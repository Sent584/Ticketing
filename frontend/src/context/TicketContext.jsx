import React, { createContext, useContext, useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

const TicketContext = createContext(null);

const INITIAL_TICKETS = [
  {
    id: 'TKT-001',
    title: 'Unable to access leave management module',
    description: 'Getting 403 error when trying to access the leave management module. This started happening after the recent update.',
    type: 'Issue',
    category: 'Technical',
    department: 'Maintenance',
    status: 'New',
    priority: 'High',
    assignedRole: 'DISHA Support Center',
    requester: {
      name: 'Dr. Rajesh Kumar',
      department: 'Computer Science',
      email: 'rajesh@iith.ac.in'
    },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    attachments: [],
    comments: [],
    timeline: [
      {
        id: '1',
        action: 'Ticket Created',
        user: 'Dr. Rajesh Kumar',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        details: 'Ticket submitted through DISHA Portal'
      },
      {
        id: '2',
        action: 'Auto-Assigned',
        user: 'System',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        details: 'Assigned to DISHA Support Center based on DISHA AI classification'
      }
    ]
  },
  {
    id: 'TKT-002',
    title: 'Query about medical reimbursement process',
    description: 'Need clarification on the new medical reimbursement policy and the documents required for claim submission.',
    type: 'Query',
    category: 'Functional',
    department: 'Finance',
    status: 'In Progress',
    priority: 'Medium',
    assignedRole: 'IITH Support Service Center',
    requester: {
      name: 'Prof. Anita Sharma',
      department: 'Electrical Engineering',
      email: 'anita@iith.ac.in'
    },
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    attachments: [],
    comments: [
      {
        id: 'c1',
        user: 'Priya Verma (HR)',
        message: 'Hi Prof. Sharma, I will share the detailed process document shortly.',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      }
    ],
    timeline: [
      {
        id: '1',
        action: 'Ticket Created',
        user: 'Prof. Anita Sharma',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        details: 'Ticket submitted through DISHA Portal'
      },
      {
        id: '2',
        action: 'Auto-Assigned',
        user: 'System',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        details: 'Assigned to IITH Support Service Center based on DISHA AI classification'
      },
      {
        id: '3',
        action: 'Status Changed',
        user: 'Priya Verma',
        timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from New to In Progress'
      }
    ]
  },
  {
    id: 'TKT-003',
    title: 'SSO login not working on mobile browser',
    description: 'Single Sign-On is failing on mobile browsers. Works fine on desktop. Tested on Chrome and Safari on iOS.',
    type: 'Issue',
    category: 'Technical',
    department: 'Maintenance',
    status: 'Hold',
    priority: 'High',
    assignedRole: 'DISHA Support Center',
    requester: {
      name: 'Amit Patel',
      department: 'Administration',
      email: 'amit@iith.ac.in'
    },
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    attachments: [],
    comments: [
      {
        id: 'c1',
        user: 'Rahul Singh (IT)',
        message: 'We are investigating this issue. It appears to be related to the recent iOS update.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      },
      {
        id: 'c2',
        user: 'Rahul Singh (IT)',
        message: 'Waiting for vendor response on the SSO module compatibility.',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        isInternal: true
      }
    ],
    timeline: [
      {
        id: '1',
        action: 'Ticket Created',
        user: 'Amit Patel',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        details: 'Ticket submitted through DISHA Portal'
      },
      {
        id: '2',
        action: 'Auto-Assigned',
        user: 'System',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        details: 'Assigned to DISHA Support Center based on DISHA AI classification'
      },
      {
        id: '3',
        action: 'Status Changed',
        user: 'Rahul Singh',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from New to In Progress'
      },
      {
        id: '4',
        action: 'Status Changed',
        user: 'Rahul Singh',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from In Progress to Hold - Waiting for vendor response'
      }
    ]
  },
  {
    id: 'TKT-004',
    title: 'Request for LTA policy clarification',
    description: 'Need to understand the new LTA block policy and eligibility criteria for the current financial year.',
    type: 'Query',
    category: 'Functional',
    department: 'Finance',
    status: 'Resolved',
    priority: 'Low',
    assignedRole: 'IITH Support Service Center',
    requester: {
      name: 'Dr. Meera Nair',
      department: 'Chemistry',
      email: 'meera@iith.ac.in'
    },
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    attachments: [],
    comments: [
      {
        id: 'c1',
        user: 'Priya Verma (HR)',
        message: 'Please find attached the LTA policy document with detailed eligibility criteria.',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      },
      {
        id: 'c2',
        user: 'Dr. Meera Nair',
        message: 'Thank you! This clarifies my query.',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      }
    ],
    timeline: [
      {
        id: '1',
        action: 'Ticket Created',
        user: 'Dr. Meera Nair',
        timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        details: 'Ticket submitted through DISHA Portal'
      },
      {
        id: '2',
        action: 'Auto-Assigned',
        user: 'System',
        timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        details: 'Assigned to IITH Support Service Center based on DISHA AI classification'
      },
      {
        id: '3',
        action: 'Status Changed',
        user: 'Priya Verma',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from New to In Progress'
      },
      {
        id: '4',
        action: 'Status Changed',
        user: 'Priya Verma',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from In Progress to Resolved - Query addressed with policy document'
      }
    ]
  },
  {
    id: 'TKT-005',
    title: 'Database connection timeout in reports module',
    description: 'Reports module is timing out when generating monthly attendance reports. Error: Connection timeout after 30 seconds.',
    type: 'Issue',
    category: 'Technical',
    department: 'Maintenance',
    status: 'In Progress',
    priority: 'Critical',
    assignedRole: 'DISHA Support Center',
    requester: {
      name: 'Sanjay Reddy',
      department: 'HR Department',
      email: 'sanjay@iith.ac.in'
    },
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    attachments: [],
    comments: [
      {
        id: 'c1',
        user: 'Rahul Singh (IT)',
        message: 'We have identified the issue. Database indexes need optimization.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      }
    ],
    timeline: [
      {
        id: '1',
        action: 'Ticket Created',
        user: 'Sanjay Reddy',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        details: 'Ticket submitted through DISHA Portal'
      },
      {
        id: '2',
        action: 'Auto-Assigned',
        user: 'System',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        details: 'Assigned to DISHA Support Center based on DISHA AI classification'
      },
      {
        id: '3',
        action: 'Priority Escalated',
        user: 'Rahul Singh',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        details: 'Priority changed from High to Critical'
      },
      {
        id: '4',
        action: 'Status Changed',
        user: 'Rahul Singh',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from New to In Progress'
      }
    ]
  },
  {
    id: 'TKT-006',
    title: 'Duplicate employee ID generated',
    description: 'System generated duplicate employee ID for new joining. Employee ID: EMP2024-0456 assigned to two different employees.',
    type: 'Issue',
    category: 'Functional',
    department: 'Student Services',
    status: 'Closed',
    priority: 'High',
    assignedRole: 'IITH Support Service Center',
    requester: {
      name: 'Kavitha Menon',
      department: 'HR Department',
      email: 'kavitha@iith.ac.in'
    },
    createdAt: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    attachments: [],
    comments: [
      {
        id: 'c1',
        user: 'Priya Verma (HR)',
        message: 'Issue has been fixed. New ID EMP2024-0457 assigned to the second employee.',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      },
      {
        id: 'c2',
        user: 'Kavitha Menon',
        message: 'Confirmed. Thank you for the quick resolution.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      }
    ],
    timeline: [
      {
        id: '1',
        action: 'Ticket Created',
        user: 'Kavitha Menon',
        timestamp: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
        details: 'Ticket submitted through DISHA Portal'
      },
      {
        id: '2',
        action: 'Auto-Assigned',
        user: 'System',
        timestamp: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
        details: 'Assigned to IITH Support Service Center based on DISHA AI classification'
      },
      {
        id: '3',
        action: 'Status Changed',
        user: 'Priya Verma',
        timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from New to In Progress'
      },
      {
        id: '4',
        action: 'Status Changed',
        user: 'Priya Verma',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from In Progress to Resolved'
      },
      {
        id: '5',
        action: 'Status Changed',
        user: 'Kavitha Menon',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from Resolved to Closed - Requester confirmed resolution'
      }
    ]
  },
  {
    id: 'TKT-007',
    title: 'VPN connection dropping frequently',
    description: 'My VPN connection keeps dropping every 10-15 minutes. This is affecting my ability to work remotely. I have tried reconnecting multiple times but the issue persists.',
    type: 'Issue',
    category: 'Technical',
    department: 'Maintenance',
    status: 'In Progress',
    priority: 'High',
    assignedRole: 'DISHA Support Center',
    requester: {
      name: 'Rahul Singh',
      department: 'IT Support',
      email: 'rahul@iith.ac.in'
    },
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    attachments: [],
    comments: [
      {
        id: 'c1',
        user: 'Vikram Patel (Network Team)',
        message: 'We are investigating the VPN server logs. Will update you shortly.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isInternal: false
      },
      {
        id: 'c2',
        user: 'Vikram Patel (Network Team)',
        message: 'Found some timeout issues in the VPN config. Testing fix now.',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        isInternal: true
      }
    ],
    timeline: [
      {
        id: '1',
        action: 'Ticket Created',
        user: 'Rahul Singh',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        details: 'Ticket submitted through DISHA Portal'
      },
      {
        id: '2',
        action: 'Auto-Assigned',
        user: 'System',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        details: 'Assigned to DISHA Support Center based on DISHA AI classification'
      },
      {
        id: '3',
        action: 'Status Changed',
        user: 'Vikram Patel',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        details: 'Changed from New to In Progress'
      }
    ]
  }
];

// Available users for demo/testing
const AVAILABLE_USERS = [
  {
    id: 'support-exec',
    name: 'Rahul Singh',
    email: 'rahul@iith.ac.in',
    role: 'DISHA Support Center',
    department: 'IT Support',
    isSupport: true
  },
  {
    id: 'hr-support',
    name: 'Priya Verma',
    email: 'priya@iith.ac.in',
    role: 'IITH Support Service Center',
    department: 'Human Resources',
    isSupport: true
  },
  {
    id: 'staff-rajesh',
    name: 'Dr. Rajesh Kumar',
    email: 'rajesh@iith.ac.in',
    role: 'Faculty',
    department: 'Computer Science',
    isSupport: false
  },
  {
    id: 'staff-anita',
    name: 'Prof. Anita Sharma',
    email: 'anita@iith.ac.in',
    role: 'Faculty',
    department: 'Electrical Engineering',
    isSupport: false
  },
  {
    id: 'staff-amit',
    name: 'Amit Patel',
    email: 'amit@iith.ac.in',
    role: 'Administrative Staff',
    department: 'Administration',
    isSupport: false
  }
];

export function TicketProvider({ children }) {
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [currentUser, setCurrentUser] = useState(AVAILABLE_USERS[0]); // Default to support exec

  const createTicket = useCallback((ticketData) => {
    const newTicket = {
      id: `TKT-${String(tickets.length + 1).padStart(3, '0')}`,
      ...ticketData,
      status: 'New',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachments: ticketData.attachments || [],
      comments: [],
      timeline: [
        {
          id: uuidv4(),
          action: 'Ticket Created',
          user: ticketData.requester.name,
          timestamp: new Date().toISOString(),
          details: 'Ticket submitted through DISHA Portal'
        },
        {
          id: uuidv4(),
          action: 'Auto-Assigned',
          user: 'System',
          timestamp: new Date().toISOString(),
          details: `Assigned to ${ticketData.assignedRole} based on DISHA AI classification`
        }
      ]
    };
    setTickets(prev => [newTicket, ...prev]);
    return newTicket;
  }, [tickets.length]);

  const updateTicketStatus = useCallback((ticketId, newStatus, comment) => {
    setTickets(prev => prev.map(ticket => {
      if (ticket.id === ticketId) {
        const timelineEntry = {
          id: uuidv4(),
          action: 'Status Changed',
          user: currentUser.name,
          timestamp: new Date().toISOString(),
          details: `Changed from ${ticket.status} to ${newStatus}${comment ? ` - ${comment}` : ''}`
        };
        return {
          ...ticket,
          status: newStatus,
          updatedAt: new Date().toISOString(),
          timeline: [...ticket.timeline, timelineEntry]
        };
      }
      return ticket;
    }));
  }, [currentUser.name]);

  const addComment = useCallback((ticketId, message, isInternal = false) => {
    setTickets(prev => prev.map(ticket => {
      if (ticket.id === ticketId) {
        const newComment = {
          id: uuidv4(),
          user: `${currentUser.name} (${currentUser.department})`,
          message,
          timestamp: new Date().toISOString(),
          isInternal
        };
        const timelineEntry = {
          id: uuidv4(),
          action: isInternal ? 'Internal Note Added' : 'Comment Added',
          user: currentUser.name,
          timestamp: new Date().toISOString(),
          details: message.substring(0, 100) + (message.length > 100 ? '...' : '')
        };
        return {
          ...ticket,
          updatedAt: new Date().toISOString(),
          comments: [...ticket.comments, newComment],
          timeline: [...ticket.timeline, timelineEntry]
        };
      }
      return ticket;
    }));
  }, [currentUser]);

  const getTicketById = useCallback((id) => {
    return tickets.find(ticket => ticket.id === id);
  }, [tickets]);

  const getTicketsByRole = useCallback((role) => {
    if (!role) return tickets;
    return tickets.filter(ticket => ticket.assignedRole === role);
  }, [tickets]);

  const getTicketsByStatus = useCallback((status) => {
    return tickets.filter(ticket => ticket.status === status);
  }, [tickets]);

  const getMyTickets = useCallback(() => {
    return tickets.filter(ticket => 
      ticket.requester.email === currentUser.email || 
      (currentUser.isSupport && ticket.assignedRole === currentUser.role)
    );
  }, [tickets, currentUser]);

  const switchUser = useCallback((userId) => {
    const user = AVAILABLE_USERS.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  return (
    <TicketContext.Provider value={{
      tickets,
      currentUser,
      availableUsers: AVAILABLE_USERS,
      createTicket,
      updateTicketStatus,
      addComment,
      getTicketById,
      getTicketsByRole,
      getTicketsByStatus,
      getMyTickets,
      switchUser
    }}>
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
}
