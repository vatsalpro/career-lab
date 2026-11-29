import React, { useState } from 'react';
import { ArrowRight, UserCheck, Sparkles, BookOpen, Clock, Target, CheckCircle2 } from 'lucide-react';

export default function OnboardingPage({ onComplete, onPreFillDemo }) {
  const [name, setName] = useState('Arjun Mehta');
  const [degree, setDegree] = useState('B.Tech');
  const [year, setYear] = useState('2nd Year');
  const [branch, setBranch] = useState('Computer Science');
  const [interests, setInterests] = useState(['AI & Machine Learning', 'Problem Solving']);
  const [selfSkills, setSelfSkills] = useState(['Python', 'Basic Mathematics']);
  const [careerGoal, setCareerGoal] = useState('Not sure (Exploring options via Career Trials)');
  const [hoursPerWeek, setHoursPerWeek] = useState(12);

  const interestOptions = ['AI & Machine Learning', 'Data Science & Analytics', 'Web Development', 'Problem Solving', 'Cloud & DevOps'];
  const skillOptions = ['Python', 'Basic Mathematics', 'JavaScript', 'SQL', 'C / C++', 'HTML & CSS'];

  const toggleInterest = (item) => {
    setInterests(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const toggleSkill = (item) => {
    setSelfSkills(prev => prev.includes(item) ? prev.filter(s => s !== item) : [...prev, item]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete({
      name,
      degree,
      year,
      branch,
      interests,
      selfReportedSkills: selfSkills.map(s => ({ name: s, level: 'Intermediate', confidence: 0.5 })),
      careerGoal,
      hoursPerWeek: Number(hoursPerWeek) || 12
    });
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-in fade-in duration-300">
      {/* Hero Banner */}
      <div className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Stage 1: Student Onboarding</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Try Before You Choose
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Instead of relying on self-reported resume claims, CareerLab tests your genuine aptitude through 6 short hands-on mini-trials in AI/ML, Data, and Web Development.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Academic Profile</h2>
            <p className="text-xs text-slate-500">Provide your current education stage</p>
          </div>
          <button
            type="button"
            onClick={onPreFillDemo}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Pre-fill Demo Student</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Degree & Year
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Areas of Interest (Select all that apply)
            </label>
            <div className="flex flex-wrap gap-2">
              {interestOptions.map(item => {
                const active = interests.includes(item);
                return (
                  <button
                    type="button"
                    key={item}
                    onClick={() => toggleInterest(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Self-Reported Skills */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Prior Familiarity (Note: Career Trials carry 3x more weight than self-reports)
            </label>
            <div className="flex flex-wrap gap-2">
              {skillOptions.map(skill => {
                const active = selfSkills.includes(skill);
                return (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Goal & Commitment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Target Goal
              </label>
              <input
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Available Study Commitment: <strong className="text-blue-600 dark:text-blue-400">{hoursPerWeek} hrs/week</strong>
              </label>
              <input
                type="range"
                min="4"
                max="30"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(e.target.value)}
                className="w-full accent-blue-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.01]"
            >
              <span>Begin Career Trials (6 Mini-Tasks)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
