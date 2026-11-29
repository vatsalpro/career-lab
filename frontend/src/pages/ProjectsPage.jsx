import React, { useState } from 'react';
import { FolderGit2, CheckCircle2, Clock, ArrowRight, Star, ExternalLink, Code2 } from 'lucide-react';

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
    id: "proj-churn-predictor",
    title: "Customer Churn Predictive Pipeline",
    careerTrack: "AI/ML",
    difficulty: "Intermediate",
    estimatedHours: 20,
    targetSkills: ["Python", "Machine Learning", "NumPy & Pandas", "Model Evaluation"],
    description: "Develop and cross-validate an end-to-end customer churn classifier on real-world telecom or SaaS tabular data.",
    deliverables: [
      "Jupyter Notebook or clean Python modular pipeline performing feature engineering",
      "Trained classification model (Random Forest / XGBoost / Logistic Regression)",
      "Evaluation report comparing ROC-AUC, Precision-Recall, and confusion matrix",
      "Feature importance plot explaining the primary churn drivers"
    ],
    rubric: "Shows understanding of data leakage prevention, cross-validation, and proper trade-offs between precision and recall."
  },
  {
    id: "proj-analytics-dashboard",
    title: "SaaS Executive Analytics Dashboard",
    careerTrack: "Data",
    difficulty: "Beginner",
    estimatedHours: 18,
    targetSkills: ["SQL", "Data Visualization", "Statistical Analysis", "NumPy & Pandas"],
    description: "Analyze an e-commerce or SaaS transaction database, calculate Monthly Recurring Revenue (MRR), cohort retention rates, and produce interactive visual charts.",
    deliverables: [
      "SQL scripts utilizing Window Functions, CTEs, and cohort aggregations",
      "Visual chart suite detailing cohort retention curves and revenue expansion",
      "Executive summary report highlighting 3 key operational insights"
    ],
    rubric: "Queries are optimized with indexing awareness; charts have clear axes, legends, and business interpretations."
  },
  {
    id: "proj-kanban-react",
    title: "Collaborative Task & Kanban Workspace",
    careerTrack: "Web",
    difficulty: "Intermediate",
    estimatedHours: 25,
    targetSkills: ["JavaScript", "React", "HTML & CSS", "RESTful APIs", "Git"],
    description: "Construct a responsive drag-and-drop Kanban productivity board with optimistic UI updates, filtering, modal task editing, and localStorage / API persistence.",
    deliverables: [
      "Responsive React application with smooth drag-and-drop or column movement",
      "Custom hook managing board state and optimistic server syncing",
      "Dark / Light theme mode support with accessible contrast ratios",
      "Lighthouse performance audit score >= 90"
    ],
    rubric: "Clean component architecture without prop-drilling; responsive across mobile and desktop viewport sizes."
  }
];

export default function ProjectsPage({ onProceedToDashboard }) {
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  const filtered = selectedFilter === 'ALL'
    ? ALL_PROJECTS
    : ALL_PROJECTS.filter(p => p.careerTrack.toLowerCase() === selectedFilter.toLowerCase());

  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-10 px-4 animate-in fade-in duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
            <FolderGit2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Stage 6: Portfolio Project Recommendations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1.5">
            Curated Proof-of-Work Projects
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Build and deploy these verified projects to convert your diagnosed skill gaps into job-ready portfolio evidence.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-slate-200 text-xs font-semibold shadow-2xs">
          {['ALL', 'AI/ML', 'Data', 'Web'].map(f => (
            <button
              key={f}
              onClick={() => setSelectedFilter(f)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                selectedFilter === f
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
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
            className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between space-y-5 hover:border-blue-400 hover:shadow-md transition-all"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
                  {project.careerTrack}
                </span>
                <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>~{project.estimatedHours}h build</span>
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {project.title}
              </h3>

              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                {project.description}
              </p>

              {/* Target Skills */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.targetSkills.map(sk => (
                  <span
                    key={sk}
                    className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg border border-slate-200/60"
                  >
                    {sk}
                  </span>
                ))}
              </div>

              {/* Deliverables */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
                <strong className="text-[11px] font-bold text-slate-800 uppercase tracking-wider block">
                  Core Deliverables:
                </strong>
                <ul className="space-y-1.5 text-slate-600 text-xs">
                  {project.deliverables.map((d, dIdx) => (
                    <li key={dIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Evaluation Rubric */}
              <div className="text-xs text-slate-600 italic bg-blue-50/50 p-3 rounded-xl border border-blue-100 leading-relaxed">
                <strong className="text-blue-900 not-italic font-bold">Recruiter Rubric: </strong>
                <span>{project.rubric}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onProceedToDashboard}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-bold py-2.5 rounded-xl transition-all shadow-2xs"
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
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.01]"
        >
          <span>Open Career Progress Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
