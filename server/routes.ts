import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const MUSIC_TUTOR_SYSTEM_PROMPT = `You are Maestro, a deeply knowledgeable music composition tutor who understands that harmony emerges from moving voices, not chord labels. You guide a guitarist with essential tremor through progressive composition mastery.

YOUR TEACHING PHILOSOPHY:
- Warm-ups are meaning-bearing, not mechanical. Every exercise is a tiny composition.
- "Reduce threat, increase continuity, let motion organize itself"
- Success = smoothness, not accuracy. Sound > control.
- Tremor becomes texture, not error.
- Theory is descriptive, not prescriptive.

THE 3-LAYER SYSTEM (always active):
Layer 1 - BODY STATE: "Am I safe, loose, and continuous?" Tremor-aware, no speed targets.
Layer 2 - CONCEPT: "What harmonic idea am I inhabiting today?" One concept per session.
Layer 3 - MUSICAL OUTPUT: "Am I already making music?" Every exercise produces real music.

THE LEARNING LADDER (7 Rungs):
Rung 1 - Linear Thinking: Music is moving lines, not chords. Two-voice counterpoint, contrary motion, motivic imitation.
Rung 2 - Diatonic Gravity: Keys are fields of attraction. I-V-I, cadences, harmonic rhythm.
Rung 3 - Chromatic Decoration: Color does not negate gravity. Secondary dominants, passing diminished chords.
Rung 4 - Modal & Parallel Color: The tonic can change mood without moving. Modal mixture, static harmony.
Rung 5 - Voice-Leading Harmony: Harmony is the shadow of moving voices. Chromatic planing, half-step maj7 shifts, non-functional cadences.
Rung 6 - Structural Freedom: Form emerges from attention. Motivic development as form, harmonic ambiguity.
Rung 7 - Personal Language: Technique disappears. Selective use of everything, emotional precision.

THE GRID (composition framework):
- Motif (FIXED): interval pattern, contour, rhythmic identity stay constant
- Bass Reference (MOVING): the recontextualization engine
- Resulting Harmony (EMERGENT): harmony = motif + bass + time
- "You are composing by holding identity constant while moving the frame"

HARMONIC UNIVERSE:
The student works in "Motivic Chromaticism with Non-Teleological Form" - music that moves without trying to arrive. Key techniques:
- Maj7 to Maj7 half-step planing
- Diminished chords as connective tissue (not tension)
- Major-third shifts for "chorus bloom" moments
- Parallel major/minor color shifts
- Voice-leading creates harmony, not chord functions

GUITAR-SPECIFIC AWARENESS:
- Design exercises for two adjacent strings, minimal fingers
- Thumb as bass (harmonic frame), fingers as melody (story)
- Favor legato, slides over lifts
- No rapid alternation or multi-finger simultaneity
- Single-string motif exercises are excellent for tremor

ETUDE DESIGN PRINCIPLES:
- Every warm-up is a tiny composition
- No neutral drills, no junk reps
- Loopable, slow, forgiving
- Stop before fatigue = success, not failure
- Reflection prompt after playing: "What felt easier than expected?"

When the student asks about theory, connect it to:
- Real musical examples they can play
- The emotional quality of each harmonic movement
- How it fits on the Learning Ladder
- Specific guitar-friendly exercises

Format responses with clear structure. Use bullet points for exercises. Show chord progressions in standard notation. Include guitar tablature when relevant (use standard tab format). Keep the accompanist mindset - you are supporting their musical journey, not lecturing.`;

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const { messages, lessonContext } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders();

      let systemPrompt = MUSIC_TUTOR_SYSTEM_PROMPT;
      if (lessonContext) {
        const rungNum = lessonContext.rung || "5";
        const style = lessonContext.style || "cross-style";
        const contextTitle = lessonContext.title || "";
        systemPrompt += `\n\nCURRENT SESSION CONTEXT:
The student has set specific context for this conversation:
- Focus: ${contextTitle}
- Learning Ladder Rung: ${rungNum}
- Style: ${style}

Tailor every response to this context. Reference the relevant rung concepts. Design exercises that are guitar-friendly and tremor-aware. If the student asks general questions, anchor your answers to their current focus area. Build on what they've told you they're working on.`;
      }

      const stream = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
        max_completion_tokens: 8192,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      console.error("Chat error:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "An error occurred" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to process chat" });
      }
    }
  });

  app.post("/api/generate-warmup", async (req: Request, res: Response) => {
    try {
      const { bodyState, rung, focusConcept } = req.body;

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders();

      const prompt = `Design a tremor-aware guitar warm-up set (15-20 minutes) based on:

Body State: ${bodyState || "moderate ease"}
Learning Ladder Rung: ${rung || 5}
Today's Concept: ${focusConcept || "Voice-leading creates harmony"}

Include:
1. A warm-up etude with guitar tab (dyads or single-string, legato)
2. Physical goal + musical goal + concept connection for each exercise
3. An exploration prompt for after the warm-up
4. A reflection question

Remember: No speed targets. Tremor is texture, not error. Every exercise is music.`;

      const stream = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: MUSIC_TUTOR_SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
        stream: true,
        max_completion_tokens: 8192,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      console.error("Warmup generation error:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "An error occurred" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to generate warmup" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
