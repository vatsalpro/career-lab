const { generateJson } = require('../llm/llmClient');

const KNOWLEDGE_BASE = {
  web: {
    keywords: ['react', 'frontend', 'event loop', 'microtask', 'javascript', 'js', 'css', 'dom', 'node', 'express', 'rest', 'api', 'web'],
    handler: (msg, context) => {
      const role = context.targetRole || 'Frontend / Full-Stack Web Developer';
      return {
        reply: `### Web Development Interview Brief (${role})

1. **JavaScript Runtime & Event Loop**:
   - **Call Stack vs Queues**: Synchronous code runs first; **Microtasks** (\`Promise.then\`, \`queueMicrotask\`) drain completely before the next **Macrotask** (\`setTimeout\`, I/O).
   - **Closures & Stale State**: In React hooks, always declare external values in \`useEffect\` / \`useCallback\` dependency arrays or use functional state updates \`setCount(c => c + 1)\`.

2. **React & Modern UI Architecture**:
   - Keep state as local as possible; lift state only when sibling components coordinate.
   - Prevent unnecessary re-renders via clean component composition before reaching for \`useMemo\`.

3. **REST APIs & Backend Contracts**:
   - Use proper status codes: \`200 OK\`, \`201 Created\` (POST), \`400 Bad Request\` (validation), \`401 Unauthorized\`, \`404 Not Found\`.
   - Sanitize query parameters and validate payloads at the route boundary.`,
        suggestedChips: [
          'Give me 3 React & JS interview questions',
          'Explain STAR behavioral format',
          'How to close my remaining skill gaps?'
        ]
      };
    }
  },

  data: {
    keywords: ['sql', 'join', 'left join', 'window function', 'pandas', 'data', 'statistics', 'a/b', 'hypothesis', 'median', 'outlier'],
    handler: (msg, context) => {
      const role = context.targetRole || 'Data Analyst / Data Scientist';
      return {
        reply: `### Data & Analytics Interview Brief (${role})

1. **SQL Predicate & Join Mastery**:
   - **LEFT JOIN Trap**: Filtering a right-table column inside \`WHERE\` discards \`NULL\` rows and turns a \`LEFT JOIN\` into an \`INNER JOIN\`. Put right-table filters inside the \`ON\` clause instead.
   - **Window Functions**: Practice \`ROW_NUMBER()\`, \`RANK()\`, and \`LAG()\` with \`PARTITION BY\` for cohort and retention queries.

2. **Data Cleaning & Imputation**:
   - Check \`NULL\` / \`None\` before numeric comparisons, and prefer **Median** over Mean on skewed distributions (session duration, revenue) to resist outlier distortion.

3. **Experimentation & Metrics**:
   - Always pair **p-values** (statistical significance) with **confidence intervals & effect size** (practical business significance).`,
        suggestedChips: [
          'Ask me a SQL window function question',
          'Explain A/B test sample ratio mismatch',
          'What portfolio project proves SQL + Python?'
        ]
      };
    }
  },

  aiml: {
    keywords: ['overfitting', 'underfitting', 'ml', 'machine learning', 'rag', 'cosine', 'embedding', 'llm', 'regularization', 'dropout', 'precision', 'recall'],
    handler: (msg, context) => {
      const role = context.targetRole || 'AI / Machine Learning Engineer';
      return {
        reply: `### AI & Machine Learning Interview Brief (${role})

1. **Generalization & Diagnostics**:
   - **Overfitting**: Near-zero training loss paired with rising validation loss. Mitigate via **early stopping**, **dropout**, **L2 weight decay**, or **data augmentation**.
   - **Data Leakage**: Fit scalers/imputers strictly on the **training split**, then transform validation/test splits.

2. **Embeddings & RAG Systems**:
   - **Cosine Similarity** (\`A·B / (||A|| ||B||)\`) measures directional semantic alignment independent of document length; always guard against zero-norm vectors.
   - Ground LLM responses with retrieved chunk IDs to prevent hallucinated citations.

3. **Model Evaluation**:
   - On imbalanced datasets (fraud, churn), accuracy is misleading—use **Precision-Recall AUC** and **F1** matched to business false-positive vs false-negative costs.`,
        suggestedChips: [
          'Precision vs Recall trade-off question',
          'How to prevent data leakage in pipelines?',
          'Practice STAR behavioral response'
        ]
      };
    }
  },

  interview: {
    keywords: ['interview', 'question', 'technical round', 'hr', 'mock', 'coding round', 'behavioral', 'star'],
    handler: (msg, context) => {
      const role = context.targetRole || 'Software Engineer';
      const gaps = context.missingSkills && context.missingSkills.length > 0
        ? context.missingSkills.join(', ')
        : 'Core Architecture & Edge-Case Testing';

      return {
        reply: `### Targeted Interview Prep for **${role}**

1. **Priority Topics From Your Gap Profile (${gaps})**:
   - **Question 1 (Concept & Trade-offs)**: *"Walk through a real scenario where ${gaps.split(',')[0]} solves a bottleneck—and when you would NOT use it."*
   - **Question 2 (Edge-Case Debugging)**: *"How does your implementation handle empty inputs, null values, malformed parameters, or rate limits?"*
   - **Question 3 (Complexity)**: State time and space complexity upfront before optimizing.

2. **STAR Behavioral Framework**:
   - **Situation & Task**: 2 crisp sentences setting the constraint.
   - **Action**: Specific engineering decision *you* made (not just "we").
   - **Result**: Measurable outcome (latency, accuracy, test coverage, or delivery speed).`,
        suggestedChips: [
          `Mock question on ${(context.missingSkills || ['JavaScript'])[0] || 'core concepts'}`,
          'Explain JavaScript event loop order',
          'Explain SQL LEFT JOIN vs WHERE filter'
        ]
      };
    }
  },

  gap: {
    keywords: ['gap', 'readiness', 'score', 'missing', 'weak', 'roadmap', 'improve', 'bridge'],
    handler: (msg, context) => {
      const role = context.targetRole || 'Target Role';
      const score = context.readinessScore !== undefined ? `${context.readinessScore}%` : 'calculated from trials';
      const missing = (context.missingSkills || []).join(', ') || 'none remaining';
      return {
        reply: `### Closing Your **${role}** Gaps (Current Readiness: **${score}**)

- **Highest-Leverage Gaps**: **${missing}**
- **Fastest Path Forward**:
  1. Complete the prerequisite-ordered milestones in your **Roadmap** tab (curated official docs + freeCodeCamp guides only).
  2. Build the matched **Portfolio Project** to turn self-study into verifiable proof-of-work.
  3. Retake the hands-on **Career Trials** without hints to boost your verified confidence score.`,
        suggestedChips: [
          `Top interview questions for ${role}`,
          'Practice STAR behavioral response',
          'How do recruiters evaluate portfolio repos?'
        ]
      };
    }
  }
};

async function generateChatResponse(userMessage, context = {}) {
  const msg = (userMessage || '').trim();
  const lowerMsg = msg.toLowerCase();

  const personalizedHeader = context.userName && context.userName !== 'Student'
    ? `Hi **${context.userName}**! 👋\n\n`
    : '';

  const hasAnyKey = Boolean(
    (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim()) ||
    (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') ||
    (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim()) ||
    process.env.OLLAMA_ENABLED
  );

  if (hasAnyKey) {
    const prompt = `Student asked a career/interview question: "${userMessage}".
Student Context:
- Target Role: ${context.targetRole || 'Software Engineer'}
- Current Readiness Score: ${context.readinessScore || 60}%
- Diagnosed Skill Gaps: ${(context.missingSkills || []).join(', ') || 'General Foundations'}

Provide a direct, structured response in Markdown with bullet points, plus 3 short follow-up prompt chips.
Respond in JSON:
{
  "reply": "string (markdown)",
  "suggestedChips": [ "string", "string", "string" ]
}`;

    try {
      const aiResponse = await generateJson({
        task: 'chat_response',
        prompt,
        systemPrompt: 'You are an expert technical career & interview coach. Return structured JSON.'
      });

      if (aiResponse && aiResponse.reply) {
        return {
          reply: `${personalizedHeader}${aiResponse.reply}`,
          suggestedChips: aiResponse.suggestedChips || ['Practice interview questions', 'How to bridge my gaps?']
        };
      }
    } catch (err) {
      console.warn('AI chat fell back to domain KB:', err.message);
    }
  }

  for (const category of Object.values(KNOWLEDGE_BASE)) {
    if (category.keywords.some(kw => lowerMsg.includes(kw))) {
      const res = category.handler(msg, context);
      return {
        reply: `${personalizedHeader}${res.reply}`,
        suggestedChips: res.suggestedChips
      };
    }
  }

  const role = context.targetRole || 'Software Engineer';
  const gaps = (context.missingSkills || []).slice(0, 3).join(', ') || 'core fundamentals';
  return {
    reply: `${personalizedHeader}great question on **${msg.replace(/[?.,!]/g, '')}** for your **${role}** path!

1. **Tie Back to Fundamentals**: Hiring loops for **${role}** test how clearly you reason about edge cases, state/data flow, and trade-offs—especially around **${gaps}**.
2. **Demonstrate Proof-of-Work**: Pair each roadmap skill with a small runnable repo containing clear setup steps and tests.
3. **Practice Under Constraints**: Re-run the timed **Career Trials** with 0 hints to sharpen diagnostic speed.`,
    suggestedChips: [
      `Give me interview questions for ${role}`,
      'How to close my remaining skill gaps?',
      'Practice STAR behavioral response'
    ]
  };
}

module.exports = {
  generateChatResponse
};
