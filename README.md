# Creator Pulse 📊

**Creator Pulse** is a web-based YouTube Analytics Dashboard designed to help content creators understand channel performance through data-driven analytics and visual insights.

The application retrieves YouTube channel and video data, processes and stores the information, and presents key performance metrics, trends, engagement statistics, top-performing videos, and content insights through an interactive dashboard.

## 🚀 Features

* **YouTube Channel Analytics**

  * Channel name
  * Subscriber count
  * Total views
  * Total videos
  * Average video length
  * Average engagement rate
  * Average views per day

* **Video Performance Analysis**

  * Top-performing videos
  * Views and engagement analysis
  * Likes and comments
  * Views-per-day analysis

* **Growth & Trend Analysis**

  * Channel growth trends
  * Year-wise views comparison
  * Daily performance analysis
  * Monthly uploads vs. views
  * Content performance trends

* **Engagement Analytics**

  * Engagement rate analysis
  * Likes and comments analysis
  * Engagement distribution

* **Content Insights**

  * Best day to publish
  * Best posting hour
  * Content trends
  * Performance-based recommendations

* **Real-Time Metrics**

  * Retrieves and processes current channel/video metrics through the application.

* **Authentication**

  * Google OAuth-based authentication
  * Session-based access control

* **AI-Powered Insights**

  * Uses Google's Generative AI capabilities to generate additional insights and recommendations from analytics data.

* **Channel Resolution**

  * Supports resolving a YouTube channel from a channel identifier or searchable channel information.

## 🛠️ Technology Stack

### Backend

* Python
* Flask
* Pandas
* MySQL Connector/Python

### APIs & Services

* YouTube Data API
* Google OAuth
* Google Generative AI

### Frontend

* HTML
* CSS
* JavaScript

### Development Tools

* Git
* GitHub
* VS Code

## 🏗️ Project Architecture

```text
Creator-Pulse/
│
├── app.py
├── analytics.py
├── youtube_etl.py
├── auth.py
├── channel_resolver.py
├── data_test.py
├── requirements.txt
│
├── static/
│   ├── css/
│   │   ├── components.css
│   │   ├── layout.css
│   │   └── variables.css
│   │
│   └── js/
│       └── dashboard.js
│
└── templates/
    ├── landing.html
    ├── login.html
    ├── index.html
    ├── feature.html
    ├── pricing.html
    └── blogs.html
```

## 🔄 Data Flow

```text
YouTube API
     ↓
Channel Resolver
     ↓
ETL / Data Processing
     ↓
MySQL Database
     ↓
Analytics Layer
     ↓
Flask API Endpoints
     ↓
JavaScript Dashboard
     ↓
Charts & Insights
```

## 📈 Analytics Pipeline

Creator Pulse follows a structured data-processing workflow:

1. Resolve the requested YouTube channel.
2. Retrieve channel and video information through the YouTube API.
3. Process and normalize the retrieved data.
4. Store channel and video information in MySQL.
5. Load stored data using Pandas.
6. Calculate KPIs, trends, engagement metrics, and content performance.
7. Expose analytics through Flask API endpoints.
8. Display the results through the interactive dashboard.
9. Generate additional recommendations using Generative AI.

## 🔑 API Endpoints

The Flask backend provides separate endpoints for different analytics operations, including:

```text
/api/kpis/<query>
/api/year-vs-views/<query>
/api/growth-trend/<query>
/api/daily-performance/<query>
/api/top-videos/<query>
/api/best-posting-day/<query>
/api/best-posting-hour/<query>
/api/monthly-uploads/<query>
/api/engagement/<query>
/api/content-trends/<query>
/api/realtime/<query>
/api/recommendations/<query>
/api/likes-comments/<query>
/api/monthly-report/<query>
/api/compare
```

These endpoints allow the frontend to retrieve specific analytics without tightly coupling the dashboard to the underlying data-processing logic.

## 🗄️ Database

The application uses **MySQL** for persistent storage of YouTube channel and video information.

The analytics layer retrieves channel-level and video-level information from the database and uses Pandas for further analysis.

Database configuration is provided through environment variables rather than hard-coded credentials.

## 🔐 Authentication & Security

Creator Pulse supports Google authentication using OAuth.

Sensitive configuration such as:

* Database username
* Database password
* Database host
* Database name
* Database port
* Flask secret key
* API credentials

should be provided through environment variables.

**Never commit API keys, OAuth credentials, database passwords, or other secrets to GitHub.**

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/Prabhu-Bitragunta/Creator-Pulse.git
```

```bash
cd Creator-Pulse
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

On macOS/Linux:

```bash
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create the required environment variables for:

```text
FLASK_SECRET_KEY
DB_USER
DB_PASSWORD
DB_HOST
DB_NAME
DB_PORT
```

You will also need the required Google/YouTube API and OAuth configuration.

### 5. Configure MySQL

Create the required MySQL database and tables used by the application.

Update the database environment variables with your local MySQL configuration.

### 6. Run the application

```bash
python app.py
```

The application will start on the local Flask development server.

Open the displayed local URL in your browser.

## 🧪 Data Processing

The project includes an ETL workflow that retrieves YouTube channel information and processes video metadata before storing it in MySQL.

The analytics layer then performs calculations such as:

* Average views per day
* Engagement rate
* Monthly views
* Estimated monthly earnings
* Top-performing videos
* Posting-day performance
* Posting-hour performance
* Content trends
* Likes and comments analysis

## 🎯 Use Cases

Creator Pulse can help content creators:

* Understand channel performance
* Identify high-performing videos
* Analyze audience engagement
* Identify effective publishing times
* Track growth trends
* Compare content performance
* Generate data-driven content recommendations

## 🔮 Future Improvements

Potential improvements include:

* Automated scheduled data synchronization
* More advanced predictive analytics
* Additional social media integrations
* Advanced creator benchmarking
* Improved recommendation models
* Automated periodic analytics reports
* Cloud deployment and scalable database infrastructure

## 👨‍💻 Author

**Prabhu Anil Kumar Bitragunta**

B.Tech — Information Technology

GitHub: `https://github.com/Prabhu-Bitragunta`

LinkedIn: `https://linkedin.com/in/bitragunta-prabhu-anil-kumar`
