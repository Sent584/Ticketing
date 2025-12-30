import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import TicketCreation from './pages/TicketCreation';
import KanbanBoard from './pages/KanbanBoard';
import TicketDetail from './pages/TicketDetail';
import { TicketProvider } from './context/TicketContext';

function App() {
  return (
    <TicketProvider>
      <Router>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<TicketCreation />} />
            <Route path="/kanban" element={<KanbanBoard />} />
            <Route path="/kanban/:role" element={<KanbanBoard />} />
            <Route path="/ticket/:id" element={<TicketDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
        <Toaster position="top-right" richColors closeButton />
      </Router>
    </TicketProvider>
  );
}

export default App;
