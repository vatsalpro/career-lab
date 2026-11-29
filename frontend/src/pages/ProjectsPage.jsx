import React, { useState, useEffect } from 'react';
import { FolderGit2, CheckCircle2, Clock, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

export default function ProjectsPage({ roleId, activeTrack, onProceedToDashboard }) {
  const [projects, setProjects] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState(
    activeTrack && activeTrack !== 'Explore' ? activeTrack : 'ALL'
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, [roleId, activeTrack]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.getProjects({ roleId: roleId || '' });
      if (res.success && res.projects) {
        setProjects(res.projects);
        if (res.activeTrack && res.activeTrack !== 'ALL') {
          setSelectedFilter(res.activeTrack);
        }
      }
    } catch (e) {
      console.error('Failed to load projects:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 font-medium">Matching portfolio projects to your skill gaps...</p>
      </div>
    );
  }

  const filtered = selectedFilter === 'ALL'
    ? projects
    : projects.filter(p => p.careerTrack.toLowerCase() === selectedFilter.toLowerCase());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Step 6 of 7 • Gap-Matched Proof-of-Work Projects
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
            Portfolio Project Recommendations
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Ranked automatically by how many of your diagnosed skill gaps each project directly verifies.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="inline-flex items-center gap-1 bg-white p-1.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold shadow-2xs">
          {['ALL', 'Web', 'Data', 'AI/ML'].map(f => (
            <button
              key={f}
              onClick={() => setSelectedFilter(f)}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                selectedFilter === f
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {f === 'ALL' ? 'All Tracks (6)' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map(project => {
          const cardTint =
            project.careerTrack === 'Web'
              ? 'bg-gradient-to-br from-emerald-50/90 via-white/92 to-cyan-50/75 border-emerald-200/90'
              : project.careerTrack === 'Data'
              ? 'bg-gradient-to-br from-indigo-50/90 via-white/92 to-purple-50/75 border-indigo-200/90'
              : 'bg-gradient-to-br from-sky-50/90 via-white/92 to-fuchsia-50/75 border-sky-200/90';

          return (
          <div
            key={project.id}
            className={`${cardTint} backdrop-blur-md rounded-3xl p-6 sm:p-7 border flex flex-col justify-between space-y-5 shadow-sm hover:shadow-lg transition-all`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md border border-blue-200">
                    {project.careerTrack}
                  </span>
                  {project.isPrimaryTrack && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md border border-emerald-200">
                      <Sparkles className="w-3 h-3" />
                      Recommended Match
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>~{project.estimatedHours}h build</span>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">{project.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Target Skills & Closed Gaps */}
              <div className="flex flex-wrap gap-1.5">
                {project.targetSkills.map(sk => {
                  const closesGap = project.closesGaps?.includes(sk);
                  return (
                    <span
                      key={sk}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${
                        closesGap
                          ? 'bg-amber-50 text-amber-900 border-amber-300'
                          : 'bg-slate-100 text-slate-700 border-slate-200/70'
                      }`}
                    >
                      {closesGap ? `Closes Gap: ${sk}` : sk}
                    </span>
                  );
                })}
              </div>

              {/* Deliverables */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2">
                <strong className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                  Required Deliverables
                </strong>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                  {project.deliverables.map((d, dIdx) => (
                    <li key={dIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Rubric */}
              <div className="text-xs sm:text-sm text-slate-600 bg-blue-50/50 p-3.5 rounded-xl border border-blue-100 leading-relaxed">
                <strong className="text-blue-900 font-bold">Evaluation Rubric: </strong>
                <span>{project.rubric}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onProceedToDashboard}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:from-indigo-700 hover:to-fuchsia-700 text-white text-sm font-extrabold py-3.5 rounded-2xl shadow-sm transition-all"
              >
                <span>Track in Readiness Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
