import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import multer from "multer";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfImport = require("pdf-parse");
const PDFParse = pdfImport.PDFParse;
import mammoth from "mammoth";
import natural from "natural";
import { removeStopwords } from "stopword";
import fs from "fs";
import cors from "cors";

// --- Skills List ---
const COMMON_SKILLS = [
  // Programming Languages
  "python", "javascript", "typescript", "java", "c++", "c#", "ruby", "php", "swift", "kotlin", "dart", "go", "rust", "scala", "perl", "objective-c", "r", "matlab",
  // Web Technologies
  "react", "node.js", "express", "angular", "vue", "next.js", "nuxt.js", "svelte", "html", "css", "tailwind", "bootstrap", "sass", "less", "redux", "graphql", "rest api", "soap", "websocket",
  // Databases
  "mongodb", "sql", "postgresql", "mysql", "oracle", "redis", "cassandra", "dynamodb", "firebase", "sqlite",
  // DevOps & Cloud
  "aws", "azure", "gcp", "docker", "kubernetes", "jenkins", "git", "github", "gitlab", "bitbucket", "terraform", "ansible", "circleci", "travis ci",
  // Data Science & ML
  "machine learning", "deep learning", "nlp", "computer vision", "data science", "data analysis", "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy", "matplotlib", "seaborn", "keras", "opencv",
  // Project Management & Tools
  "project management", "agile", "scrum", "kanban", "jira", "confluence", "trello", "asana", "slack",
  // Soft Skills
  "communication", "teamwork", "leadership", "problem solving", "critical thinking", "time management", "adaptability", "creativity", "emotional intelligence",
  // Design
  "ui/ux", "figma", "adobe xd", "photoshop", "illustrator", "sketch", "canva",
  // Testing
  "testing", "unit testing", "integration testing", "jest", "mocha", "chai", "cypress", "selenium", "puppeteer", "playwright"
];

// --- Suggestions Pool ---
const INITIAL_SUGGESTIONS = [
  { id: "s1", text: "Quantify your achievements with numbers and percentages.", weight: 1.0 },
  { id: "s2", text: "Use strong action verbs like 'Led', 'Developed', 'Optimized'.", weight: 1.0 },
  { id: "s3", text: "Tailor your professional summary to match the job description.", weight: 1.0 },
  { id: "s4", text: "Ensure your resume is ATS-friendly by using a clean layout.", weight: 1.0 },
  { id: "s5", text: "Include relevant certifications to boost your credibility.", weight: 1.0 },
  { id: "s6", text: "Highlight your soft skills through specific examples in your experience.", weight: 1.0 },
  { id: "s7", text: "Keep your resume concise, ideally 1-2 pages.", weight: 1.0 },
  { id: "s8", text: "Check for any spelling or grammatical errors.", weight: 1.0 }
];

const WEIGHTS_FILE = "suggestions_weights.json";

function loadWeights() {
  if (fs.existsSync(WEIGHTS_FILE)) {
    return JSON.parse(fs.readFileSync(WEIGHTS_FILE, "utf-8"));
  }
  return INITIAL_SUGGESTIONS;
}

function saveWeights(weights: any) {
  fs.writeFileSync(WEIGHTS_FILE, JSON.stringify(weights, null, 2));
}

// --- Preprocessing ---
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

function preprocessText(text: string) {
  // Lowercase
  let processed = text.toLowerCase();
  // Remove punctuation
  processed = processed.replace(/[^\w\s]/g, "");
  // Tokenize
  const tokens = tokenizer.tokenize(processed) || [];
  // Remove stopwords
  const filteredTokens = removeStopwords(tokens);
  // Stemming (as a simple form of lemmatization)
  return filteredTokens.map(token => stemmer.stem(token)).join(" ");
}

function extractSkills(text: string) {
  if (!text) return [];
  const lowerText = text.toLowerCase();
  return COMMON_SKILLS.filter(skill => {
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Improved boundary check:
    // 1. If skill starts with a word character, require a word boundary at the start.
    // 2. If skill ends with a word character, require a word boundary at the end.
    // This handles cases like "C++", "C#", ".NET", "Node.js" correctly.
    const startBoundary = /^\w/.test(skill) ? '\\b' : '';
    const endBoundary = /\w$/.test(skill) ? '\\b' : '';
    const regex = new RegExp(`${startBoundary}${escapedSkill}${endBoundary}`, 'i');
    return regex.test(lowerText);
  });
}

// --- Similarity Calculation ---
function calculateCosineSimilarity(text1: string, text2: string) {
  const tfidf = new natural.TfIdf();
  tfidf.addDocument(text1);
  tfidf.addDocument(text2);

  const vec1: { [key: string]: number } = {};
  const vec2: { [key: string]: number } = {};

  tfidf.listTerms(0).forEach(item => {
    vec1[item.term] = item.tfidf;
  });
  tfidf.listTerms(1).forEach(item => {
    vec2[item.term] = item.tfidf;
  });

  const allTerms = new Set([...Object.keys(vec1), ...Object.keys(vec2)]);
  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  allTerms.forEach(term => {
    const v1 = vec1[term] || 0;
    const v2 = vec2[term] || 0;
    dotProduct += v1 * v2;
    mag1 += v1 * v1;
    mag2 += v2 * v2;
  });

  const magnitude = Math.sqrt(mag1) * Math.sqrt(mag2);
  return magnitude === 0 ? 0 : dotProduct / magnitude;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  const upload = multer({ storage: multer.memoryStorage() });

  // --- API Routes ---

  app.post("/api/match", upload.fields([{ name: "resume", maxCount: 1 }, { name: "jd_file", maxCount: 1 }]), async (req: any, res: any) => {
    try {
      const resumeFile = req.files["resume"]?.[0];
      const jdFile = req.files["jd_file"]?.[0];
      const jdTextFromInput = req.body.jd_text;

      if (!resumeFile) {
        return res.status(400).json({ error: "Resume is required" });
      }

      let resumeText = "";
      if (resumeFile.mimetype === "application/pdf") {
        const parser = new PDFParse({ data: resumeFile.buffer });
        const data = await parser.getText();
        resumeText = data.text;
      } else if (resumeFile.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        const data = await mammoth.extractRawText({ buffer: resumeFile.buffer });
        resumeText = data.value;
      } else {
        resumeText = resumeFile.buffer.toString();
      }

      let jdText = jdTextFromInput || "";
      if (jdFile) {
        if (jdFile.mimetype === "application/pdf") {
          const parser = new PDFParse({ data: jdFile.buffer });
          const data = await parser.getText();
          jdText = data.text;
        } else if (jdFile.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
          const data = await mammoth.extractRawText({ buffer: jdFile.buffer });
          jdText = data.value;
        } else {
          jdText = jdFile.buffer.toString();
        }
      }

      if (!jdText) {
        return res.status(400).json({ error: "Job description is required" });
      }

      console.log("--- Extraction Debug ---");
      console.log("Resume Text Length:", resumeText.length);
      console.log("JD Text Length:", jdText.length);
      console.log("Resume Text Preview:", resumeText.substring(0, 200));
      console.log("JD Text Preview:", jdText.substring(0, 200));

      // Preprocessing
      const processedResume = preprocessText(resumeText);
      const processedJD = preprocessText(jdText);

      // Similarity
      const similarity = calculateCosineSimilarity(processedResume, processedJD);
      const matchPercentage = Math.round(similarity * 100);

      // Skills (Manual Fallback for baseline)
      const resumeSkills = extractSkills(resumeText);
      const jdSkills = extractSkills(jdText);

      res.json({
        match_percentage: matchPercentage,
        resume_text: resumeText,
        jd_text: jdText,
        manual_resume_skills: resumeSkills,
        manual_jd_skills: jdSkills,
        suggestions_pool: loadWeights().slice(0, 3)
      });
    } catch (error) {
      console.error("Match error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/feedback", (req, res) => {
    const { suggestionId, feedback } = req.body; // feedback: "yes" or "no"
    if (!suggestionId || !feedback) {
      return res.status(400).json({ error: "suggestionId and feedback are required" });
    }

    const weights = loadWeights();
    const index = weights.findIndex((s: any) => s.id === suggestionId);

    if (index !== -1) {
      if (feedback === "yes") {
        weights[index].weight += 0.1;
      } else if (feedback === "no") {
        weights[index].weight = Math.max(0.1, weights[index].weight - 0.1);
      }
      saveWeights(weights);
    }

    res.json({ success: true });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
