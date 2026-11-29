import React, { useState } from 'react';
import { ArrowRight, UserCheck, Sparkles, BookOpen, Clock, Target, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function OnboardingPage({ onComplete, onPreFillDemo, onGoBack }) {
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
    <div className="max-w-4xl mx-auto py-8 sm:py-10 px-4 animate-in fade-in duration-300">
      {/* Top Breadcrumb / Back button */}
      <div className="mb-4">
        <button
          type="button"
          onClick={onGoBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Welcome</span>
        </button>
      </div>

      {/* Header Banner */}
      <div className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Stage 1: Student Onboarding</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Define Your Starting Context
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto font-normal">
          Provide your current academic baseline. Next, you will take 6 diagnostic mini-trials to measure your genuine problem-solving fit.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Academic Background</h2>
            <p className="text-xs text-slate-500">College degree, year, and areas of curiosity</p>
          </div>
          <button
            type="button"
            onClick={onPreFillDemo}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3.5 py-1.5 rounded-xl border border-blue-200 shadow-2xs transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Pre-fill Demo Student</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Degree & Year
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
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
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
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
            <label className="block text-xs font-bold text-slate-700">
              Prior Familiarity (Note: Hands-on trials carry 3x more weight than claims)
            </label>
            <div className="flex flex-wrap gap-2">
              {skillOptions.map(skill => {
                const active = selfSkills.includes(skill);
                return (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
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
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Direction
              </label>
              <input
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Available Study Commitment: <strong className="text-blue-600">{hoursPerWeek} hrs/week</strong>
              </label>
              <input
                type="range"
                min="4"
                max="30"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(e.target.value)}
                className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Action button */}
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.01]"
            >
              <span>Begin 6 Hands-On Career Trials</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
