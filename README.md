# Sentiment Analytics Dashboard

This **Sentiment Analytics Dashboard** is a **React-based web application** designed to analyze and visualize sentiment data from user-generated content (e.g., tweets, posts). The dashboard uses **CSV files** as data sources and displays insights such as **Satisfaction**, **Complaints**, and **Neutral sentiment** for each user. Users can select different profiles to view detailed metrics, including pie charts, percentages, and a breakdown of sentiment analysis.

## Features

* **Real-time Data Processing**: The application calculates and visualizes sentiment metrics based on the user's selected profile and the uploaded CSV data.
* **User Selection**: Users can select a specific profile from a dropdown to see the sentiment data related to that profile.
* **Sentiment Metrics**: Metrics like **Satisfaction**, **Complaints**, and **Neutral** sentiments are shown with corresponding percentages.
* **Interactive Pie Charts**: Sentiment distribution is visualized using pie charts, making it easier to understand the sentiment trends.
* **Recent Activity Feed**: Displays recent posts from the selected user along with their sentiment.
* **CSV Upload**: Users can upload a CSV file containing user data (e.g., **text**, **sentiment**, **platform**) to process and display the sentiment analysis.


## Screenshots

### Dashboard View

<img width="1915" height="1015" alt="image" src="https://github.com/user-attachments/assets/6cf9cd21-bd55-46dc-b787-ccf6083916a5" />

This is the **main dashboard** where users can select their username from the dropdown. Once a user is selected, the dashboard displays:

* **Satisfaction Percentage** (positive sentiment indicators).
* **Complaints Percentage** (negative sentiment indicators).
* **Neutral Sentiment Percentage**.

Below the key metrics, a **pie chart** visually breaks down the sentiment distribution for the selected user.

### Recent Activity

The "Recent Activity" section shows recent posts of the selected user with sentiment labels, helping to understand the real-time emotions associated with their posts.

---

## Getting Started

### Prerequisites

To run this project locally, you will need to have the following installed on your machine:

* **Node.js** (v14 or higher)
* **npm** (comes with Node.js)
* **React** (used in this project)
* A **web browser** to view the project (e.g., Chrome, Firefox)

### Installation

1. **Clone the Repository**:

   Clone the repository to your local machine:

   ```bash
   git clone https://github.com/Saad00SD/sentiment-analytics-dashboard.git
   cd sentiment-analytics-dashboard
   ```

2. **Install Dependencies**:

   Navigate to the project directory and install the necessary dependencies:

   ```bash
   npm install
   ```

3. **Start the Development Server**:

   Run the following command to start the project:

   ```bash
   npm run dev
   ```

4. Open your browser and go to `http://localhost:5173` to view the dashboard.

### File Structure

The project is structured as follows:

```
sentiment-analytics-dashboard/
├── public/
│   └── sentimentdataset.csv   # CSV file containing user sentiment data
├── src/
│   └── App.jsx                # Main app component
│   └── ...
├── README.md                  # Project documentation
├── package.json               # Project metadata and dependencies
├── ...
```

---

## How It Works

### User Selection

* **Dropdown Menu**: The user can select a specific profile from the dropdown. Once a user is selected, the app fetches their sentiment data from the CSV and displays it in the dashboard.

### Sentiment Analysis

* **Satisfaction**: The app calculates the percentage of **positive** sentiment based on keywords such as **happy**, **joy**, **love**, etc.
* **Complaints**: The app calculates the percentage of **negative** sentiment based on keywords like **anger**, **sad**, **hate**, etc.
* **Neutral Sentiment**: If the sentiment doesn’t fit the positive or negative categories, it is classified as neutral.

### Real-time Visualization

* **Pie Chart**: The sentiment distribution is shown as a pie chart, where each sentiment type (positive, negative, neutral) is represented with different colors.

### CSV File Data

The data in the CSV file is structured as follows:

| User    | Sentiment | Text                  | Platform  | Hashtags | Retweets | Likes | Country | Year | Month | Day | Hour |
| ------- | --------- | --------------------- | --------- | -------- | -------- | ----- | ------- | ---- | ----- | --- | ---- |
| User123 | Positive  | "Great day today!"    | Twitter   | #happy   | 10       | 50    | USA     | 2023 | 05    | 10  | 08   |
| User123 | Negative  | "Worst service ever!" | Instagram | #angry   | 5        | 30    | USA     | 2023 | 05    | 10  | 12   |

* Each row represents a **post** by the user.
* The **Sentiment** column holds the sentiment of the text (Positive/Negative/Neutral).
* The **Text** column holds the content of the post.
* The **Platform** column shows the platform where the post was made (Twitter, Instagram, etc.).

---

