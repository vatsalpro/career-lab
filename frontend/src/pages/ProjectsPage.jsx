import React, { useState, useEffect } from 'react';
import { FolderGit2, CheckCircle2, Clock, ArrowRight, Star, ExternalLink, Code2 } from 'lucide-react';
import { api } from '../lib/api';

const ALL_PROJECTS = [
  {
    id: "proj-rag-copilot",
    title: "Document RAG Intelligence Copilot",
    careerTrack: "AI/ML",
    difficulty: "Intermediate",
    estimatedHours: 24,
    targetSkills: ["Python", "LLM Integration", "RESTful APIs", "Prompt Engineering"],
    description: "Build an end-to-end question-answering assistant that chunks PDF/markdown documents, retrieves relevant context using vector similarity, and synthesizes citations with an LLM.",
    deliverables: [
      "FastAPI or Express service accepting document uploads and queries",
      "Chunking and embedding pipeline with metadata tracking",
      "Grounded answer generation preventing hallucinations with exact source citations",
      "Comprehensive GitHub README with architecture diagram"
    ],
    rubric: "Code demonstrates proper error handling on token rate limits, clean prompt templates, and verifiable source citations."
  },
  {
    "id": "proj-churn-predictor",
    "title": "Customer Churn Predictive Pipeline",
    "careerTrack": "AI/ML",
    "difficulty": "Intermediate",
    "estimatedHours": 20,
    "targetSkills": ["Python", "Machine Learning", "NumPy & Pandas", "Model Evaluation"],
    "description": "Develop and cross-validate an end-to-end customer churn classifier on real-world telecom or SaaS tabular data.",
    "deliverables": [
      "Jupyter Notebook or clean Python modular pipeline performing feature engineering",
      "Trained classification model (Random Forest / XGBoost / Logistic Regression)",
      "Evaluation report comparing ROC-AUC, Precision-Recall, and confusion matrix",
      "Feature importance plot explaining the primary churn drivers"
    ],
    "rubric": "Shows understanding of data leakage prevention, cross-validation, and proper trade-offs between precision and recall."
  },
  {
    "id": "proj-analytics-dashboard",
    "title": "SaaS Executive Analytics Dashboard",
    "careerTrack": "Data",
    "difficulty": "Beginner",
    "estimatedHours": 18,
    "targetSkills": ["SQL", "Data Visualization", "Statistical Analysis", "NumPy & Pandas"],
    "description": "Analyze an e-commerce or SaaS transaction database, calculate Monthly Recurring Revenue (MRR), cohort retention rates, and produce interactive visual charts.",
    "deliverables": [
      "SQL scripts utilizing Window Functions, CTEs, and cohort aggregations",
      "Visual chart suite detailing cohort retention curves and revenue expansion",
      "Executive summary report highlighting 3 key operational insights"
    ],
    "rubric": "Queries are optimized with indexing awareness; charts have clear axes, legends, and business interpretations."
  },
  {
    "id": "proj-kanban-react",
    "title": "Collaborative Task & Kanban Workspace",
    "careerTrack": "Web",
    "difficulty": "Intermediate",
    "estimatedHours": 25,
    "targetSkills": ["JavaScript", "React", "HTML & CSS", "RESTful APIs", "Git"],
    "description": "Construct a responsive drag-and-drop Kanban productivity board with optimistic UI updates, filtering, modal task editing, and localStorage / API persistence.",
    "deliverables": [
      "Responsive React application with smooth drag-and-drop or column movement",
      "Custom hook managing board state and optimistic server syncing",
      "Dark / Light theme mode support with accessible contrast ratios",
      "Lighthouse performance audit score >= 90"
    ],
    "rubric": "Clean component architecture without prop-drilling; responsive across mobile and desktop viewport sizes."
  }
];

export default function ProjectsPage({ onProceedToDashboard }) {
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  const filtered = selectedFilter === 'ALL'
    ? ALL_PROJECTS
    : ALL_PROJECTS.filter(p => p.careerTrack.toLowerCase() === selectedFilter.toLowerCase());

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-in fade-in duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Stage 6: Portfolio Project Recommendations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            Curated Proof-of-Work Projects
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Build and deploy these verified projects to convert your diagnosed skill gaps into job-ready portfolio evidence.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
          {['ALL', 'AI/ML', 'Data', 'Web'].map(f => (
            <button
              key={f}
              onClick={() => setSelectedFilter(f)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                selectedFilter === f
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map(project => (
          <div
            key={project.id}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md flex flex-col justify-between space-y-4 hover:border-blue-400 dark:hover:border-blue-600 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                  {project.careerTrack}
                </span>
                <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>~{project.estimatedHours}h build</span>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {project.title}
              </h3>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {project.description}
              </p>

              {/* Target Skills */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.targetSkills.map(sk => (
                  <span
                    key={sk}
                    className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md"
                  >
                    {sk}
                  </span>
                ))}
              </div>

              {/* Deliverables */}
              <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-3 border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                <strong className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                  Core Deliverables:
                </strong>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400 text-[11px]">
                  {project.deliverables.map((d, dIdx) => (
                    <li key={dIdx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Evaluation Rubric */}
              <div className="text-[11px] text-slate-500 italic bg-blue-50/40 dark:bg-blue-950/20 p-2.5 rounded-xl border border-blue-100 dark:border-blue-900/40">
                <strong>Recruiter Rubric: </strong>{project.rubric}
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onProceedToDashboard}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-800 dark:text-slate-200 text-xs font-bold py-2.5 rounded-xl transition-all"
              >
                <span>Track in Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Action Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={onProceedToDashboard}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all"
        >
          <span>Open Career Progress Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
