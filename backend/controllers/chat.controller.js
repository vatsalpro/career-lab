const { generateChatResponse } = require('../services/chat.service');
const { db } = require('../config/db');

exports.handleChatMessage = async (req, res) => {
  try {
    const { message, history = [], context: clientContext } = req.body || {};

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot be empty.'
      });
    }

    const context = { ...(clientContext || {}) };

    if (req.user && req.user.userId) {
      const userId = req.user.userId;
      const userRecord = db.findOne('users', { id: userId });
      const profile = db.findOne('profiles', { userId });

      if (userRecord) {
        context.userName = userRecord.name;
      }
      if (profile) {
        context.userName = profile.name || context.userName;
        context.preferredTrack = profile.preferredTrack || context.preferredTrack;
        context.targetRole = profile.careerGoal || context.targetRole;
      }

      const analyses = db.find('analyses', { userId });
      if (analyses && analyses.length > 0) {
        const latest = analyses[analyses.length - 1];
        context.targetRole = latest.roleTitle || latest.targetRole || context.targetRole;
        context.readinessScore = latest.readinessScore ?? context.readinessScore;
        context.missingSkills = (latest.missingSkills || []).map(s => s.name || s);
        context.verifiedSkills = (latest.matchedSkills || []).map(s => s.name || s);
      }
    }

    const result = await generateChatResponse(message, context, history);

    return res.json({
      success: true,
      source: result.source || 'fallback',
      provider: result.provider || null,
      reply: result.reply,
      suggestedChips: result.suggestedChips || [],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Chat controller error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process AI chat message.',
      reply: 'I encountered an unexpected issue. Please ask again or select one of the suggested topics below.',
      suggestedChips: ['Give me mock interview questions', 'How to bridge my skill gaps?']
    });
  }
};
