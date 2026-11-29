import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AmbientBackground from './components/AmbientBackground';
import Navbar from './components/Navbar';
import Stepper from './components/Stepper';
import Footer from './components/Footer';
import InterviewCopilot from './components/InterviewCopilot';
import { FloatingCoachLauncher } from './components/CoachMascot';
import WelcomePage from './pages/WelcomePage';
import OnboardingPage from './pages/OnboardingPage';
import TrialsPage from './pages/TrialsPage';
import FitRevealPage from './pages/FitRevealPage';
import GapPage from './pages/GapPage';
import RoadmapPage from './pages/RoadmapPage';
import ProjectsPage from './pages/ProjectsPage';
import DashboardPage from './pages/DashboardPage';
import {
  api,
  getCurrentUser,
  setCurrentUser,
  getSavedProfile,
  setSavedProfile,
  setToken
} from './lib/api';

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [user, setUser] = useState(() => getCurrentUser());
  const [profile, setProfile] = useState(() => getSavedProfile());
  const [presetTrackForOnboard, setPresetTrackForOnboard] = useState('Web');
  const [preferredTrack, setPreferredTrack] = useState(() => getSavedProfile()?.preferredTrack || 'Web');
  const [selectedRoleId, setSelectedRoleId] = useState(() => getSavedProfile()?.targetRoleId || 'frontend-developer');
  const [latestGapContext, setLatestGapContext] = useState(null);

  useEffect(() => {
    const existing = getCurrentUser();
    if (!existing) {
      handleLoadDemoStudent(false);
    }
  }, []);

  const syncSession = (res) => {
    if (res.token) setToken(res.token);
    if (res.user) {
      setCurrentUser(res.user);
      setUser(res.user);
    }
    if (res.profile) {
      setSavedProfile(res.profile);
      setProfile(res.profile);
      if (res.profile.preferredTrack) setPreferredTrack(res.profile.preferredTrack);
      if (res.profile.targetRoleId) setSelectedRoleId(res.profile.targetRoleId);
    }
  };

  const handleLoadDemoStudent = async (jumpToTrials = true) => {
    try {
      const res = await api.demoLogin();
      if (res.success) {
        syncSession(res);
        setLatestGapContext(null);
        if (jumpToTrials) {
          await api.resetTrials().catch(() => {});
          setCurrentStep(2);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } catch (e) {
      console.warn('Demo login notice:', e.message);
    }
  };

  const handleStartFromHome = (trackKey) => {
    setPresetTrackForOnboard(trackKey || 'Explore');
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOnboardingComplete = (res) => {
    if (res && res.success) {
      syncSession(res);
      setLatestGapContext(null);
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStep = (stepId) => {
    setCurrentStep(stepId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900">
      {/* Animated Light-Theme Aurora & Floating Geometry Backdrop */}
      <AmbientBackground />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Website Top Navbar */}
        <Navbar
          currentStep={currentStep}
          onSelectStep={goToStep}
          onOpenCoach={() => setIsCoachOpen(true)}
          onLoadDemoStudent={() => handleLoadDemoStudent(true)}
          currentUser={user}
          activeTrack={preferredTrack}
        />

        {/* Workflow Progress Bar (shown on inner pages) */}
        <Stepper
          currentStep={currentStep}
          onSelectStep={goToStep}
        />

        {/* Smooth Animated Page Views */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {currentStep === 0 && (
                <WelcomePage
                  onStartWithTrack={handleStartFromHome}
                  onStartDemo={() => handleLoadDemoStudent(true)}
                  onOpenCoach={() => setIsCoachOpen(true)}
                />
              )}

              {currentStep === 1 && (
                <OnboardingPage
                  initialTrack={presetTrackForOnboard}
                  currentProfile={profile}
                  onComplete={handleOnboardingComplete}
                  onLoadDemoPreset={() => handleLoadDemoStudent(false)}
                />
              )}

              {currentStep === 2 && (
                <TrialsPage
                  preferredTrack={preferredTrack}
                  onCompleteAllTrials={() => goToStep(3)}
                />
              )}

              {currentStep === 3 && (
                <FitRevealPage
                  onProceedToGap={(roleId, track) => {
                    if (roleId) setSelectedRoleId(roleId);
                    if (track) setPreferredTrack(track);
                    goToStep(4);
                  }}
                  onTryTrack={(track) => {
                    if (track) setPreferredTrack(track);
                    goToStep(2);
                  }}
                />
              )}

              {currentStep === 4 && (
                <GapPage
                  initialRoleId={selectedRoleId}
                  onRoleChange={(roleId, analysisObj) => {
                    if (roleId) setSelectedRoleId(roleId);
                    if (analysisObj) setLatestGapContext(analysisObj);
                  }}
                  onProceedToRoadmap={(roleId) => {
                    if (roleId) setSelectedRoleId(roleId);
                    goToStep(5);
                  }}
                />
              )}

              {currentStep === 5 && (
                <RoadmapPage
                  roleId={selectedRoleId}
                  defaultHoursPerWeek={profile?.hoursPerWeek || 12}
                  defaultTargetWeeks={profile?.targetWeeks || 8}
                  onProceedToProjects={() => goToStep(6)}
                />
              )}

              {currentStep === 6 && (
                <ProjectsPage
                  roleId={selectedRoleId}
                  activeTrack={latestGapContext?.careerTrack || preferredTrack}
                  onProceedToDashboard={() => goToStep(7)}
                />
              )}

              {currentStep === 7 && (
                <DashboardPage
                  onRetakeTrials={() => goToStep(2)}
                  onOpenCoach={() => setIsCoachOpen(true)}
                  onNavigateStep={goToStep}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Website Footer */}
        <Footer
          onLaunchTrack={handleStartFromHome}
          onSelectStep={goToStep}
        />
      </div>

      {/* Floating Friendly Lumi Companion Launcher */}
      <FloatingCoachLauncher
        isOpen={isCoachOpen}
        onOpen={() => setIsCoachOpen(true)}
      />

      {/* Friendly Lumi Career & Interview Coach Drawer */}
      <InterviewCopilot
        isOpen={isCoachOpen}
        onClose={() => setIsCoachOpen(false)}
        context={{
          userName: user?.name || profile?.name || 'Student',
          preferredTrack: latestGapContext?.careerTrack || preferredTrack || 'Web Development',
          targetRole: latestGapContext?.roleTitle || profile?.careerGoal || 'Software Engineer',
          readinessScore: latestGapContext?.readinessScore ?? 60,
          missingSkills: [
            ...(latestGapContext?.missingSkills?.map(s => s.name) || []),
            ...(latestGapContext?.weakSkills?.map(s => s.name) || [])
          ]
        }}
      />
    </div>
  );
}
