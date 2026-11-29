const { generateJson } = require('../llm/llmClient');

// Comprehensive Offline Semantic Knowledge Base covering all key career domains
const KNOWLEDGE_BASE = {
  interview: {
    keywords: ['interview', 'interview question', 'technical round', 'hr round', 'mock interview', 'coding round', 'behavioral', 'star method', 'interview prep'],
    handler: (msg, context) => {
      const gaps = context.missingSkills && context.missingSkills.length > 0
        ? context.missingSkills.join(', ')
        : 'System Architecture & Data Structures';

      return {
        reply: `Here is your **Targeted Technical Interview Preparation Plan** 🎯 based on your diagnosed skill gaps:

1. **Top Focus Areas (Bridging Your Diagnosed Gaps: ${gaps})**:
   - **Explain Trade-offs**: When asked about ${gaps.split(',')[0] || 'core concepts'}, explain *why* you chose a specific data structure or algorithm over alternatives.
   - **Edge Cases First**: Always check input constraints, negative numbers, empty arrays, and null values before typing code.
   - **Time & Space Complexity**: State Big-$O$ complexity immediately ($O(N)$, $O(N \\log N)$, $O(1)$ space).

2. **Behavioral STAR Technique**:
   - **Situation**: Describe the project context.
   - **Task**: The specific problem you faced.
   - **Action**: The exact technical initiative you took.
   - **Result**: Quantified impact (e.g., *"Reduced latency by 35%"*).

👉 *Try solving trials again under timed conditions on the **Career Trials** tab to build interview confidence!*`,
        suggestedChips: [
          'Give me Python interview questions',
          'Explain overfitting vs underfitting',
          'How to answer STAR questions?',
          'What-If Career Simulation'
        ]
      };
    }
  },

  roadmap: {
    keywords: ['roadmap', 'curriculum', 'learning path', 'study plan', 'pathway', 'how to start', 'guide me'],
    handler: (msg, context) => {
      const role = context.targetRole || 'AI / Machine Learning Engineer';
      return {
        reply: `Here is your **Strategic Competency Roadmap** for **${role}** 🗺️:

- 📅 **Phase 1: Foundations & Core Logic**
  - Master clean data structures, algorithm efficiency, and version control with Git.
- 📅 **Phase 2: Domain-Specific Tooling**
  - Practice hands-on libraries, API protocols, and testing frameworks.
- 📅 **Phase 3: Portfolio Capstone**
  - Build and deploy one end-to-end verified portfolio project from your recommended projects list.
- 📅 **Phase 4: Mock Technical Polish**
  - Timed problem solving and system design discussions.

Check out your personalized, time-fitted weekly milestones on the **Roadmap** tab!`,
        suggestedChips: ['Check my skill gaps', 'View Recommended Projects', 'Simulate What-If Boost']
      };
    }
  },

  gap: {
    keywords: ['gap', 'readiness', 'score', 'missing skill', 'weak skill', 'weakness'],
    handler: (msg, context) => {
      const score = context.readinessScore !== undefined ? `${context.readinessScore}%` : 'calculated from trials';
      const missing = (context.missingSkills || []).join(', ') || 'reviewing trials';
      return {
        reply: `Your current **Career Readiness Score** is **${score}** 📊.

Key Gaps Identified:
- **Priority Competencies**: ${missing}
- **Action Plan**: Complete the weekly milestones on your personalized roadmap to systematically close these gaps. Each completed project directly boosts your readiness score!`,
        suggestedChips: ['Start weekly roadmap', 'Take Career Trials', 'Simulate adding Docker']
      };
    }
  }
};

async function generateChatResponse(userMessage, context = {}) {
  const msg = (userMessage || '').trim();
  const lowerMsg = msg.toLowerCase();

  const personalizedHeader = context.userName && context.userName !== 'Student'
    ? `Hi **${context.userName}**! `
    : '';

  // 1. Try LLM Provider Chain if keys available
  const prompt = `Student asked a career question: "${userMessage}".
Student Context:
- Target Role: ${context.targetRole || 'AI / Machine Learning Engineer'}
- Current Readiness Score: ${context.readinessScore || 65}%
- Diagnosed Skill Gaps: ${(context.missingSkills || ['Machine Learning', 'SQL']).join(', ')}

Provide a direct, encouraging, highly structured response in clean Markdown with clear bullet points.
Also provide 3 relevant follow-up prompt chips.
Respond in JSON with schema:
{
  "reply": "string (markdown)",
  "suggestedChips": [ "string", "string", "string" ]
}`;

  try {
    const aiResponse = await generateJson({
      task: 'chat_response',
      prompt,
      systemPrompt: 'You are an intelligent Career Mentor and Technical Coach. Return structured JSON with helpful advice.'
    });

    if (aiResponse && aiResponse.reply) {
      return {
        reply: `${personalizedHeader}${aiResponse.reply}`,
        suggestedChips: aiResponse.suggestedChips || ['Give me 4-week roadmap', 'How to bridge gaps?', 'Take Career Trials']
      };
    }
  } catch (err) {
    console.warn('AI chat generation fell back to semantic KB:', err.message);
  }

  // 2. Offline Semantic Knowledge Base fallback
  for (const [key, category] of Object.entries(KNOWLEDGE_BASE)) {
    if (category.keywords.some(kw => lowerMsg.includes(kw))) {
      const res = category.handler(msg, context);
      return {
        reply: `${personalizedHeader}${res.reply}`,
        suggestedChips: res.suggestedChips
      };
    }
  }

  // 3. General intelligent mentor default
  return {
    reply: `${personalizedHeader}That is an important question regarding **${msg.replace(/[?.,!]/g, '')}**!

Here is how to approach this strategically:
1. **Focus on Proof of Work**: Recruiters and engineering hiring managers evaluate hands-on trial results and deployed projects far above self-reported claims.
2. **Close Blocker Gaps First**: Check your **Skill Gap Analysis** tab to see which skills carry the highest weight in your target role.
3. **Pace Your Learning**: Use the **Time-Fitted Roadmap** to track weekly hours and avoid burn-out.

Would you like to simulate your readiness boost or practice technical interview questions?`,
    suggestedChips: [
      'Top technical interview questions',
      'What-if career simulation',
      'View my roadmap'
    ]
  };
}

module.exports = {
  generateChatResponse
};
