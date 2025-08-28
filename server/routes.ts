import express, { Request, Response } from 'express';
import { Server } from 'http';
import { getStudyTimeData } from './api/study-time';
import { storage } from './index';

export async function registerRoutes(app: express.Express): Promise<Server> {
  // Create HTTP server
  const server = new Server(app);

  // User routes
  app.get('/api/user', async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(1); // Default user ID
      res.json(user);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  });

  // Subject routes
  app.get('/api/subjects', async (req: Request, res: Response) => {
    try {
      const subjects = await storage.getSubjects();
      res.json(subjects);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      res.status(500).json({ error: 'Failed to fetch subjects' });
    }
  });

  app.post('/api/subjects', async (req: Request, res: Response) => {
    try {
      const subject = await storage.createSubject(req.body);
      res.status(201).json(subject);
    } catch (error) {
      console.error('Error creating subject:', error);
      res.status(500).json({ error: 'Failed to create subject' });
    }
  });

  app.patch('/api/subjects/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const subject = await storage.updateSubject(id, req.body);
      if (!subject) {
        return res.status(404).json({ error: 'Subject not found' });
      }
      res.json(subject);
    } catch (error) {
      console.error('Error updating subject:', error);
      res.status(500).json({ error: 'Failed to update subject' });
    }
  });

  app.delete('/api/subjects/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSubject(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting subject:', error);
      res.status(500).json({ error: 'Failed to delete subject' });
    }
  });

  // Flashcard routes
  app.get('/api/flashcards', async (req: Request, res: Response) => {
    try {
      const flashcards = await storage.getFlashcards();
      res.json(flashcards);
    } catch (error) {
      console.error('Error fetching flashcards:', error);
      res.status(500).json({ error: 'Failed to fetch flashcards' });
    }
  });

  app.get('/api/subjects/:id/flashcards', async (req: Request, res: Response) => {
    try {
      const subjectId = parseInt(req.params.id);
      const flashcards = await storage.getFlashcardsBySubject(subjectId);
      res.json(flashcards);
    } catch (error) {
      console.error('Error fetching flashcards by subject:', error);
      res.status(500).json({ error: 'Failed to fetch flashcards' });
    }
  });

  app.post('/api/flashcards', async (req: Request, res: Response) => {
    try {
      const flashcard = await storage.createFlashcard(req.body);
      res.status(201).json(flashcard);
    } catch (error) {
      console.error('Error creating flashcard:', error);
      res.status(500).json({ error: 'Failed to create flashcard' });
    }
  });

  app.patch('/api/flashcards/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const flashcard = await storage.updateFlashcard(id, req.body);
      if (!flashcard) {
        return res.status(404).json({ error: 'Flashcard not found' });
      }
      res.json(flashcard);
    } catch (error) {
      console.error('Error updating flashcard:', error);
      res.status(500).json({ error: 'Failed to update flashcard' });
    }
  });

  app.delete('/api/flashcards/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteFlashcard(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting flashcard:', error);
      res.status(500).json({ error: 'Failed to delete flashcard' });
    }
  });

  // Planner routes
  app.get('/api/planner', async (req: Request, res: Response) => {
    try {
      const plannerItems = await storage.getPlannerItems();
      res.json(plannerItems);
    } catch (error) {
      console.error('Error fetching planner items:', error);
      res.status(500).json({ error: 'Failed to fetch planner items' });
    }
  });

  app.get('/api/planner/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const plannerItem = await storage.getPlannerItem(id);
      if (!plannerItem) {
        return res.status(404).json({ error: 'Planner item not found' });
      }
      res.json(plannerItem);
    } catch (error) {
      console.error('Error fetching planner item:', error);
      res.status(500).json({ error: 'Failed to fetch planner item' });
    }
  });

  app.post('/api/planner', async (req: Request, res: Response) => {
    try {
      const plannerItem = await storage.createPlannerItem(req.body);
      res.status(201).json(plannerItem);
    } catch (error) {
      console.error('Error creating planner item:', error);
      res.status(500).json({ error: 'Failed to create planner item' });
    }
  });

  app.patch('/api/planner/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const plannerItem = await storage.updatePlannerItem(id, req.body);
      if (!plannerItem) {
        return res.status(404).json({ error: 'Planner item not found' });
      }
      res.json(plannerItem);
    } catch (error) {
      console.error('Error updating planner item:', error);
      res.status(500).json({ error: 'Failed to update planner item' });
    }
  });

  app.delete('/api/planner/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deletePlannerItem(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting planner item:', error);
      res.status(500).json({ error: 'Failed to delete planner item' });
    }
  });

  // Study session routes
  app.get('/api/study-sessions', async (req: Request, res: Response) => {
    try {
      const studySessions = await storage.getStudySessions();
      res.json(studySessions);
    } catch (error) {
      console.error('Error fetching study sessions:', error);
      res.status(500).json({ error: 'Failed to fetch study sessions' });
    }
  });

  app.post('/api/study-sessions', async (req: Request, res: Response) => {
    try {
      const studySession = await storage.createStudySession(req.body);
      res.status(201).json(studySession);
    } catch (error) {
      console.error('Error creating study session:', error);
      res.status(500).json({ error: 'Failed to create study session' });
    }
  });

  // Study time data route
  app.get('/api/study-time/:view', async (req: Request, res: Response) => {
    try {
      const view = req.params.view;
      const data = await getStudyTimeData(view, storage);
      res.json(data);
    } catch (error) {
      console.error('Error fetching study time data:', error);
      res.status(500).json({ error: 'Failed to fetch study time data' });
    }
  });

  return server;
}