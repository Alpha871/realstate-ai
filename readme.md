# 🏠 Portugal Property AI Assistant

An intelligent real estate analytics platform for the Portuguese property market, featuring automated valuation modeling (AVM) and AI-powered renovation cost analysis.

![Property AI Assistant Demo](prediction.png)
![Property AI Assistant Demo](bad_condition.png)
![Property AI Assistant Demo](good_condition.png)

## ✨ Features

### 🎯 Price Prediction (AVM)

- Machine learning-based property valuation
- Input property characteristics including location, type, area, etc.
- Real-time price estimates based on market data
- ROI analysis with rental yield calculations

### 🔍 Renovation Cost Analyzer

- AI-powered property condition assessment
- Automated damage detection from images
- Detailed renovation cost estimates
- Timeline projections for repairs
- Priority repair recommendations

### 🗺️ Coming Soon

- Rental Yield Map
- Investment ROI Calculator
- Market Trends Analysis
- Risk & Regulation Insights

## 🛠️ Tech Stack

### Frontend

- Next.js 14 (TypeScript)
- TailwindCSS
- Shadcn/ui Components
- React Hook Form + Zod

### Backend

- FastAPI
- PyTorch & Scikit-learn
- LLaVA Vision Language Model
- Random Forest Model (Property Valuation)

### ML/Data

- Python
- Pandas & NumPy
- Jupyter Notebooks
- Scikit-learn Pipeline

## 📦 Project Structure

```
├── app/                      # Frontend Next.js app
│   └── predictor/
│       ├── components/
│       ├── app/             # Pages & routes
│       └── lib/             # Utilities
├── fastapi-model-api/       # Backend API
│   └── app/
│       ├── api/             # API endpoints
│       ├── services/        # Business logic
│       └── model_artifacts/ # ML models
└── model_training/          # ML training notebooks
```

## 🚀 Getting Started

1. Clone the repository:

```bash
git clone https://github.com/Alpha871/realstate-ai.git
```

2. Install frontend dependencies:

```bash
cd app/predictor
npm install
```

3. Install backend dependencies:

```bash
cd fastapi-model-api
pip install -r requirements.txt
```

4. Start the development servers:

Frontend:

```bash
cd app/predictor
npm run dev
```

Backend:

```bash
cd fastapi-model-api
uvicorn app.main:app --reload
```

Visit `http://localhost:3000` to use the application.

## 📊 Dataset

The model is trained on Portuguese real estate data including:

- Property characteristics (type, area, rooms, etc.)
- Location data
- Energy certificates
- Historical prices
- Construction years

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Contributors

- [Alpha bah](https://github.com/alpha871)

## 🙏 Acknowledgments

- [Hugging Face](https://huggingface.co/) for LLaVA model
- [Shadcn/ui](https://ui.shadcn.com/) for React components
- Portuguese real estate data providers
# realstate-ai
# realstate-ai
