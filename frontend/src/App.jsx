import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Stepper from './components/Stepper';
import InterviewCopilot from './components/InterviewCopilot';
import OnboardingPage from './pages/OnboardingPage';
import TrialsPage from './pages/TrialsPage';
import FitRevealPage from './pages/FitRevealPage';
import GapPage from './pages/GapPage';
import RoadmapPage from './pages/RoadmapPage';
import ProjectsPage from './pages/ProjectsPage';
import DashboardPage from './pages/DashboardPage';
import { api, getCurrentUser, setCurrentUser, setToken } from './lib/api';

export default function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [darkMode, setDarkMode] = useState(false);
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState('ai-ml-engineer');

  useEffect(() => {
    // Check initial user session or login demo student
    const existing = getCurrentUser();
    if (existing) {
      setUser(existing);
    } else {
      handleLoadDemoStudent();
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  const handleLoadDemoStudent = async () => {
    try {
      const res = await api.demoLogin();
      if (res.success && res.token) {
        setToken(res.token);
        setCurrentUser(res.user);
        setUser(res.user);
      }
    } catch (e) {
      console.warn('Demo login notice:', e.message);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors`}>
      {/* Top Navbar */}
      <Navbar
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenCoach={() => setIsCoachOpen(true)}
        onLoadDemoStudent={handleLoadDemoStudent}
        currentUser={user}
      />

      {/* Guided 7-Stage Stepper */}
      <Stepper
        currentStep={currentStep}
        onSelectStep={(stepId) => setCurrentStep(stepId)}
      />

      {/* Stage Views */}
      <main className="pb-16">
        {currentStep === 1 && (
          <OnboardingPage
            onComplete={() => setCurrentStep(2)}
            onPreFillDemo={handleLoadDemoStudent}
          />
        )}

        {currentStep === 2 && (
          <TrialsPage
            onCompleteAllTrials={() => setCurrentStep(3)}
          />
        )}

        {currentStep === 3 && (
          <FitRevealPage
            onProceedToGap={() => setCurrentStep(4)}
            onRetakeTrials={() => setCurrentStep(2)}
          />
        )}

        {currentStep === 4 && (
          <GapPage
            onProceedToRoadmap={(roleId) => {
              if (roleId) setSelectedRoleId(roleId);
              setCurrentStep(5);
            }}
          />
        )}

        {currentStep === 5 && (
          <RoadmapPage
            roleId={selectedRoleId}
            onProceedToProjects={() => setCurrentStep(6)}
          />
        )}

        {currentStep === 6 && (
          <ProjectsPage
            onProceedToDashboard={() => setCurrentStep(7)}
          />
        )}

        {currentStep === 7 && (
          <DashboardPage
            onRetakeTrials={() => setCurrentStep(2)}
            onOpenCoach={() => setIsCoachOpen(true)}
            onNavigateStep={(stepId) => setCurrentStep(stepId)}
          />
        )}
      </main>

      {/* Technical Interview Coach Drawer */}
      <InterviewCopilot
        isOpen={isCoachOpen}
        onClose={() => setIsCoachOpen(false)}
        context={{
          userName: user?.name || 'Arjun Mehta',
          targetRole: selectedRoleId === 'ai-ml-engineer' ? 'AI / Machine Learning Engineer' : 'Full Stack Developer',
          readinessScore: 72,
          missingSkills: ['Machine Learning', 'Model Evaluation', 'Docker']
        }}
      />
    </div>
  );
}
