# 📚 Book Recommendation System using NLP

## 🔹 Overview
This project is a Book Recommendation System that uses Natural Language Processing (NLP) techniques to recommend books based on content similarity and user preferences.

Unlike traditional systems, it analyzes book descriptions and user reviews, making recommendations more accurate, meaningful, and personalized.

## 🔹 Features 🚀
📖 **Book-based recommendations** (search by book name)
👤 **Personalized recommendations** (based on user preferences)
🔍 **NLP-based text preprocessing**
📊 **TF-IDF feature extraction**
📐 **Cosine similarity for matching books**
😊 **Sentiment analysis** (via TextBlob)
🔢 **Dynamic Top-N recommendations** (user selectable)

## 🔹 Tech Stack 🛠️
### 🔸 Backend
- **Python (Flask)**
- **NLTK** (Text preprocessing)
- **Scikit-learn** (TF-IDF, Cosine Similarity)
- **TextBlob** (Sentiment Analysis)
- **Joblib** (Model persistence)

### 🔸 Frontend
- **HTML, CSS, JavaScript**
- **Modern UI** with glassmorphism and dynamic animations

## 📁 Project Structure
```
/project
  /backend
    app.py             # Flask API server
    train.py           # Model training script
    /model             # Persisted model files
    /nltk_data         # Local NLTK resources
  /frontend
    index.html         # Main UI
    style.css          # Modern styling
    script.js          # Frontend logic
  goodreads_data.xlsx  # Dataset
  venv/                # Python virtual environment
```

## 🔹 Dataset 📊
The dataset consists of thousands of books from Goodreads including:
- Book Title
- Description
- Author 
- Genres
- Avg Rating
- URL (Goodreads Link)

## 🔹 How It Works ⚙️
1. **User enters a book name**: The system searches for the book in the dataset.
2. **Text data is preprocessed**: Descriptions undergo tokenization, stopword removal, and lemmatization.
3. **TF-IDF converts text into numerical vectors**: Captures the importance of words in context.
4. **Cosine similarity computes matching**: Finds books with the most similar descriptive vectors.
5. **Books are ranked**: Scores are adjusted based on sentiment analysis of the content.
6. **Top-N recommendations are displayed**: Results are shown in an interactive, animated card-based UI.

## 🔹 API Endpoints 🌐
### 📌 Book-Based Recommendation
`GET /recommend?book_name=<name>&n=<number>`

## 🔹 Installation & Setup ⚡
### 1️⃣ Setup Environment
Ensure your virtual environment is ready:
```powershell
venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

### 2️⃣ Train the AI Model
Process the dataset and generate the similarity matrix:
```powershell
venv\Scripts\python.exe backend\train.py
```

### 3️⃣ Run Backend
Start the Flask server:
```powershell
venv\Scripts\python.exe backend\app.py
```

### 4️⃣ Run Frontend
Open `frontend/index.html` in your browser.

## 🔹 Example 🎯
**Input:**
- Book: *Harry Potter*
- N: *5*

**Output:**
- *Percy Jackson*
- *The Hobbit*
- *Lord of the Rings*
- *Chronicles of Narnia*
- *Eragon*

## 🔹 Advantages ✅
- Solves cold-start problem for content
- Uses advanced NLP for higher relevance
- Provides fast recommendations via pre-trained models
- Intuitive and premium user interface

## 🔹 Conclusion 📌
This project demonstrates how NLP and machine learning techniques can be used to build an intelligent and efficient recommendation system that improves over traditional approaches.

---
**👨‍💻 Author: Krishna Sai & Team**

⭐ Support the project by sharing it with others!
