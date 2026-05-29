"""
preprocessor.py
---------------
NLP Text Preprocessing Pipeline:
  1. Lowercase conversion
  2. Remove punctuation (regex)
  3. Tokenization
  4. Remove stopwords (NLTK)
  5. Lemmatization (WordNet Lemmatizer)
"""

import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize

# Download required NLTK data on first run
def download_nltk_data():
    packages = ["stopwords", "wordnet", "punkt", "punkt_tab", "averaged_perceptron_tagger"]
    for pkg in packages:
        try:
            nltk.download(pkg, quiet=True)
        except Exception as e:
            print(f"[Preprocessor] NLTK download warning ({pkg}): {e}")

download_nltk_data()

# Initialize lemmatizer
lemmatizer = WordNetLemmatizer()

# Load English stopwords
try:
    STOP_WORDS = set(stopwords.words("english"))
except Exception:
    STOP_WORDS = set()


def preprocess_text(text: str) -> str:
    """
    Apply full NLP preprocessing pipeline to input text.

    Pipeline steps:
      1. Lowercase
      2. Remove punctuation / special characters
      3. Tokenize
      4. Remove stopwords
      5. Lemmatize

    Args:
        text: Raw input text.

    Returns:
        Preprocessed text as a single space-joined string.
    """
    if not text:
        return ""

    # 1. Lowercase
    text = text.lower()

    # 2. Remove punctuation (keep alphanumeric and spaces)
    text = re.sub(r"[^a-zA-Z0-9\s\+\#\.]", " ", text)

    # 3. Tokenize
    try:
        tokens = word_tokenize(text)
    except Exception:
        tokens = text.split()

    # 4. Remove stopwords + short tokens
    tokens = [t for t in tokens if t not in STOP_WORDS and len(t) > 1]

    # 5. Lemmatize
    tokens = [lemmatizer.lemmatize(t) for t in tokens]

    return " ".join(tokens)
