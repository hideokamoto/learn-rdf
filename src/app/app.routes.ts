import { Routes } from '@angular/router';

const lessonPage = () => import('./pages/lesson/lesson-page').then((m) => m.LessonPage);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'tutorial',
    loadComponent: () => import('./pages/tutorial/tutorial-page').then((m) => m.TutorialPage),
  },
  {
    path: 'stage1',
    loadComponent: () => import('./pages/stage1/stage1-page').then((m) => m.Stage1Page),
  },
  {
    path: 'stage2',
    loadComponent: () => import('./pages/stage2/stage2-page').then((m) => m.Stage2Page),
  },
  {
    path: 'gamify',
    loadComponent: () => import('./pages/gamify/gamify-page').then((m) => m.GamifyPage),
  },
  { path: 'stage3', data: { stage: 's3' }, loadComponent: lessonPage },
  { path: 'stage4', data: { stage: 's4' }, loadComponent: lessonPage },
  { path: '**', redirectTo: '' },
];
