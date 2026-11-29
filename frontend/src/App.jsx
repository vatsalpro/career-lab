import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Stepper from './components/Stepper';
import InterviewCopilot from './components/InterviewCopilot';
import WelcomePage from './pages/WelcomePage';
import OnboardingPage from './pages/OnboardingPage';
import TrialsPage from './pages/TrialsPage';
import FitRevealPage from './pages/FitRevealPage';
import GapPage from './pages/GapPage';
import RoadmapPage from './pages/RoadmapPage';
import ProjectsPage from './pages/ProjectsPage';
import DashboardPage from './pages/DashboardPage';
import { api, getCurrentUser, setCurrentUser, setToken } from './lib/api';

export default function App() {
  const [currentStep, setCurrentStep] = useState(0); // 0 = Welcome Screen
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState('ai-ml-engineer');

  useEffect(() => {
    // Check initial user session or login demo student silently
    const existing = getCurrentUser();
    if (existing) {
      setUser(existing);
    } else {
      handleLoadDemoStudent(false);
    }
  }, []);

  const handleLoadDemoStudent = async (jumpToTrials = true) => {
    try {
      const res = await api.demoLogin();
      if (res.success && res.token) {
        setToken(res.token);
        setCurrentUser(res.user);
        setUser(res.user);
        if (jumpToTrials) {
          setCurrentStep(2); // Jump straight to Career Trials
        }
      }
    } catch (e) {
      console.warn('Demo login notice:', e.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors">
      {/* Top Navbar */}
      <Navbar
        onOpenCoach={() => setIsCoachOpen(true)}
        onLoadDemoStudent={() => handleLoadDemoStudent(true)}
        onGoHome={() => setCurrentStep(0)}
        currentUser={user}
      />

      {/* Guided Stepper */}
      <Stepper
        currentStep={currentStep}
        onSelectStep={(stepId) => setCurrentStep(stepId)}
      />

      {/* Active Stage Views */}
      <main className="pb-16">
        {currentStep === 0 && (
          <WelcomePage
            onStartCustom={() => setCurrentStep(1)}
            onStartDemo={() => handleLoadDemoStudent(true)}
          />
        )}

        {currentStep === 1 && (
          <OnboardingPage
            onComplete={() => setCurrentStep(2)}
            onPreFillDemo={() => handleLoadDemoStudent(false)}
            onGoBack={() => setCurrentStep(0)}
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
