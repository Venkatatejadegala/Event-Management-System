// Mock database for testing without MySQL
// This simulates database operations using in-memory data

let users = [
  {
    id: 1,
    email: 'admin@college.edu',
    password: '$2b$10$tzKKcl8xs.I9EDuQhpb/n.R2Z4v8drrxEo8pn9Ks0W3DSExEQLvQm', // admin123
    role: 'admin',
    created_at: new Date()
  },
  {
    id: 2,
    email: 'student@college.edu',
    password: '$2b$10$3NrMfys7QO8kzSMs/3fs4egkFqjjyGlWL9qc645AhbPyt3Cn2VtmW', // student123
    role: 'student',
    created_at: new Date()
  }
];

let studentDetails = [
  {
    id: 1,
    user_id: 2,
    name: 'John Doe',
    age: 20,
    dob: new Date('2004-01-15'),
    year_of_study: '2nd Year',
    college: 'ABC College',
    branch: 'Computer Science',
    year: '2023',
    phone: '9876543210',
    created_at: new Date()
  }
];

let events = [
  {
    id: 1,
    name: 'Tech Symposium 2024',
    description: 'Annual technology symposium featuring latest innovations in AI, ML, and Web Development',
    event_date: new Date('2024-12-15'),
    event_time: '09:00:00',
    location: 'Main Auditorium',
    max_participants: 200,
    current_participants: 1,
    registration_deadline: new Date('2024-12-10'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 2,
    name: 'Cultural Fest',
    description: 'Annual cultural festival with music, dance, and drama performances',
    event_date: new Date('2024-12-20'),
    event_time: '18:00:00',
    location: 'Open Air Theater',
    max_participants: 500,
    current_participants: 0,
    registration_deadline: new Date('2024-12-15'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 3,
    name: 'Sports Day',
    description: 'Inter-college sports competition including cricket, football, and athletics',
    event_date: new Date('2024-12-25'),
    event_time: '08:00:00',
    location: 'Sports Complex',
    max_participants: 300,
    current_participants: 1,
    registration_deadline: new Date('2024-12-20'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 4,
    name: 'Hackathon 2024',
    description: '48-hour coding competition with exciting prizes and mentorship',
    event_date: new Date('2025-01-15'),
    event_time: '10:00:00',
    location: 'Computer Lab',
    max_participants: 100,
    current_participants: 0,
    registration_deadline: new Date('2025-01-10'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 5,
    name: 'Career Fair 2025',
    description: 'Connect with top companies and explore internship and job opportunities',
    event_date: new Date('2025-02-10'),
    event_time: '10:00:00',
    location: 'Convention Center',
    max_participants: 400,
    current_participants: 0,
    registration_deadline: new Date('2025-02-05'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 6,
    name: 'Science Exhibition',
    description: 'Showcase innovative projects and research work by students',
    event_date: new Date('2025-02-20'),
    event_time: '09:30:00',
    location: 'Science Block',
    max_participants: 150,
    current_participants: 0,
    registration_deadline: new Date('2025-02-15'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 7,
    name: 'Literary Festival',
    description: 'Poetry recitation, debate competition, and creative writing workshops',
    event_date: new Date('2025-03-05'),
    event_time: '14:00:00',
    location: 'Library Hall',
    max_participants: 120,
    current_participants: 0,
    registration_deadline: new Date('2025-02-28'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 8,
    name: 'Robotics Workshop',
    description: 'Hands-on workshop on building and programming robots',
    event_date: new Date('2025-03-15'),
    event_time: '09:00:00',
    location: 'Engineering Lab',
    max_participants: 50,
    current_participants: 0,
    registration_deadline: new Date('2025-03-10'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 9,
    name: 'Music Concert',
    description: 'Live performance by college bands and solo artists',
    event_date: new Date('2025-03-25'),
    event_time: '19:00:00',
    location: 'Amphitheater',
    max_participants: 300,
    current_participants: 0,
    registration_deadline: new Date('2025-03-20'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 10,
    name: 'Entrepreneurship Summit',
    description: 'Learn from successful entrepreneurs and pitch your startup ideas',
    event_date: new Date('2025-04-10'),
    event_time: '10:00:00',
    location: 'Business School',
    max_participants: 200,
    current_participants: 0,
    registration_deadline: new Date('2025-04-05'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 11,
    name: 'Art Exhibition',
    description: 'Display of paintings, sculptures, and digital art by students',
    event_date: new Date('2025-04-20'),
    event_time: '11:00:00',
    location: 'Art Gallery',
    max_participants: 100,
    current_participants: 0,
    registration_deadline: new Date('2025-04-15'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 12,
    name: 'Environmental Awareness Campaign',
    description: 'Tree planting, recycling workshop, and sustainability discussions',
    event_date: new Date('2025-04-22'),
    event_time: '08:00:00',
    location: 'Campus Grounds',
    max_participants: 250,
    current_participants: 0,
    registration_deadline: new Date('2025-04-18'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 13,
    name: 'Hackathon 2025',
    description: '48-hour coding competition with prizes and networking opportunities',
    event_date: new Date('2025-01-15'),
    event_time: '09:00:00',
    location: 'Computer Lab Building',
    max_participants: 100,
    current_participants: 0,
    registration_deadline: new Date('2025-01-10'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 14,
    name: 'Photography Workshop',
    description: 'Learn professional photography techniques and photo editing',
    event_date: new Date('2025-01-20'),
    event_time: '14:00:00',
    location: 'Media Center',
    max_participants: 30,
    current_participants: 0,
    registration_deadline: new Date('2025-01-15'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 15,
    name: 'Debate Competition',
    description: 'Inter-college debate competition on current affairs and social issues',
    event_date: new Date('2025-01-25'),
    event_time: '10:00:00',
    location: 'Auditorium',
    max_participants: 50,
    current_participants: 0,
    registration_deadline: new Date('2025-01-20'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 16,
    name: 'Cooking Masterclass',
    description: 'Learn to cook delicious international cuisines with professional chefs',
    event_date: new Date('2025-02-05'),
    event_time: '16:00:00',
    location: 'Culinary Arts Center',
    max_participants: 25,
    current_participants: 0,
    registration_deadline: new Date('2025-01-30'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 17,
    name: 'Yoga & Meditation Retreat',
    description: 'Relaxing weekend retreat with yoga sessions and meditation workshops',
    event_date: new Date('2025-02-08'),
    event_time: '07:00:00',
    location: 'Wellness Center',
    max_participants: 40,
    current_participants: 0,
    registration_deadline: new Date('2025-02-03'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 18,
    name: 'Gaming Tournament',
    description: 'Esports tournament featuring popular games with cash prizes',
    event_date: new Date('2025-02-12'),
    event_time: '12:00:00',
    location: 'Gaming Lounge',
    max_participants: 80,
    current_participants: 0,
    registration_deadline: new Date('2025-02-07'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 19,
    name: 'Book Reading Club',
    description: 'Monthly book discussion and author meet-and-greet sessions',
    event_date: new Date('2025-02-15'),
    event_time: '15:00:00',
    location: 'Library Conference Room',
    max_participants: 35,
    current_participants: 0,
    registration_deadline: new Date('2025-02-10'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 20,
    name: 'Dance Workshop',
    description: 'Learn various dance styles including contemporary, hip-hop, and classical',
    event_date: new Date('2025-02-18'),
    event_time: '17:00:00',
    location: 'Dance Studio',
    max_participants: 45,
    current_participants: 0,
    registration_deadline: new Date('2025-02-13'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 21,
    name: 'AI & Machine Learning Seminar',
    description: 'Expert talks on artificial intelligence, machine learning, and future technology trends',
    event_date: new Date('2025-02-22'),
    event_time: '11:00:00',
    location: 'Tech Innovation Hub',
    max_participants: 120,
    current_participants: 0,
    registration_deadline: new Date('2025-02-17'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 22,
    name: 'Volunteer Community Service',
    description: 'Help local community through various service activities and social work',
    event_date: new Date('2025-02-25'),
    event_time: '09:00:00',
    location: 'Community Center',
    max_participants: 60,
    current_participants: 0,
    registration_deadline: new Date('2025-02-20'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 23,
    name: 'Stand-up Comedy Night',
    description: 'Laugh out loud with talented comedians and open mic performances',
    event_date: new Date('2025-03-01'),
    event_time: '19:30:00',
    location: 'Comedy Club',
    max_participants: 150,
    current_participants: 0,
    registration_deadline: new Date('2025-02-25'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 24,
    name: 'Investment & Finance Workshop',
    description: 'Learn about personal finance, investments, and wealth building strategies',
    event_date: new Date('2025-03-05'),
    event_time: '13:00:00',
    location: 'Business School',
    max_participants: 75,
    current_participants: 0,
    registration_deadline: new Date('2025-02-28'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  },
  {
    id: 25,
    name: 'Movie Screening & Discussion',
    description: 'Watch award-winning films followed by insightful discussions',
    event_date: new Date('2025-03-08'),
    event_time: '18:00:00',
    location: 'Cinema Hall',
    max_participants: 200,
    current_participants: 0,
    registration_deadline: new Date('2025-03-03'),
    status: 'active',
    created_by: 1,
    created_at: new Date()
  }
];

let registrations = [
  // Start with no registrations to avoid confusion
  // Students can register for events fresh
];

// Mock database object that mimics MySQL2 promise interface
const mockDb = {
  query: async (sql, params = []) => {
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 10));
    
    // Parse SQL and return appropriate data
    const sqlLower = sql.toLowerCase().trim();
    
    // User queries
    if (sqlLower.includes('select * from users where email = ?')) {
      const email = params[0];
      const user = users.find(u => u.email === email);
      return [[user || null]];
    }
    
    if (sqlLower.includes('select * from users where id = ?')) {
      const userId = parseInt(params[0]);
      const user = users.find(u => u.id === userId);
      return [[user || null]];
    }
    
    
    if (sqlLower.includes('select role from users where id = ?')) {
      const id = parseInt(params[0]);
      const user = users.find(u => u.id === id);
      return [[{ role: user?.role || null }]];
    }
    
    if (sqlLower.includes('insert into users')) {
      const newUser = {
        id: users.length + 1,
        email: params[0],
        password: params[1],
        role: params[2] || 'student',
        created_at: new Date()
      };
      users.push(newUser);
      return [{ insertId: newUser.id }];
    }
    
    // Student details queries
    if (sqlLower.includes('select * from student_details where user_id = ?')) {
      const userId = parseInt(params[0]);
      const details = studentDetails.find(d => d.user_id === userId);
      return [[details || null]];
    }
    
    if (sqlLower.includes('insert into student_details')) {
      const newDetails = {
        id: studentDetails.length + 1,
        user_id: params[0],
        name: params[1],
        age: params[2],
        dob: new Date(params[3]),
        year_of_study: params[4],
        college: params[5],
        branch: params[6],
        year: params[7],
        phone: params[8],
        created_at: new Date()
      };
      studentDetails.push(newDetails);
      return [{ insertId: newDetails.id }];
    }
    
    if (sqlLower.includes('update student_details')) {
      const userId = parseInt(params[7]); // user_id is last parameter
      const detailsIndex = studentDetails.findIndex(d => d.user_id === userId);
      if (detailsIndex !== -1) {
        studentDetails[detailsIndex] = {
          ...studentDetails[detailsIndex],
          name: params[0],
          age: params[1],
          dob: new Date(params[2]),
          year_of_study: params[3],
          college: params[4],
          branch: params[5],
          year: params[6]
        };
      }
      return [{ affectedRows: 1 }];
    }
    
    // Event queries
    if (sqlLower.includes('select e.id, e.name, e.description, e.event_date, e.event_time, e.location from events e join registrations r on e.id = r.event_id where r.user_id = ? and r.status = \'registered\'')) {
      const userId = parseInt(params[0]);
      const userRegistrations = registrations.filter(r => r.user_id === userId && r.status === 'registered');
      const registeredEvents = userRegistrations.map(reg => {
        const event = events.find(e => e.id === reg.event_id);
        return event;
      }).filter(Boolean);
      return [registeredEvents];
    }
    
    // More flexible registered events query
    if (sqlLower.includes('select e.id, e.name, e.description, e.event_date, e.event_time, e.location') && sqlLower.includes('from events e join registrations r') && sqlLower.includes('where r.user_id = ? and r.status = \'registered\'')) {
      const userId = parseInt(params[0]);
      const userRegistrations = registrations.filter(r => r.user_id === userId && r.status === 'registered');
      const registeredEvents = userRegistrations.map(reg => {
        const event = events.find(e => e.id === reg.event_id);
        return event;
      }).filter(Boolean);
      return [registeredEvents];
    }
    
    // Available events query - more flexible matching
    if (sqlLower.includes('select e.*') && sqlLower.includes('current_participants') && sqlLower.includes('from events e') && sqlLower.includes('where e.id not in') && sqlLower.includes('and e.status = \'active\'')) {
      const userId = parseInt(params[0]);
      const userRegisteredEventIds = registrations
        .filter(r => r.user_id === userId && r.status === 'registered')
        .map(r => r.event_id);
      const availableEvents = events
        .filter(e => !userRegisteredEventIds.includes(e.id) && e.status === 'active')
        .map(event => ({
          ...event,
          current_participants: registrations.filter(r => r.event_id === event.id && r.status === 'registered').length
        }));
      return [availableEvents];
    }
    
    // Alternative available events query matching
    if (sqlLower.includes('select e.*') && sqlLower.includes('current_participants') && sqlLower.includes('from events e') && sqlLower.includes('where e.id not in') && sqlLower.includes('select event_id from registrations where user_id = ? and status = \'registered\'')) {
      const userId = parseInt(params[0]);
      const userRegisteredEventIds = registrations
        .filter(r => r.user_id === userId && r.status === 'registered')
        .map(r => r.event_id);
      const availableEvents = events
        .filter(e => !userRegisteredEventIds.includes(e.id) && e.status === 'active')
        .map(event => ({
          ...event,
          current_participants: registrations.filter(r => r.event_id === event.id && r.status === 'registered').length
        }));
      return [availableEvents];
    }
    
    if (sqlLower.includes('select * from events where id = ? and status = \'active\'')) {
      const eventId = parseInt(params[0]);
      const event = events.find(e => e.id === eventId && e.status === 'active');
      return [[event || null]];
    }
    
    if (sqlLower.includes('select * from registrations where user_id = ? and event_id = ?')) {
      const userId = parseInt(params[0]);
      const eventId = parseInt(params[1]);
      const registration = registrations.find(r => r.user_id === userId && r.event_id === eventId);
      return [[registration || null]];
    }
    
    if (sqlLower.includes('select count(*) as count from registrations where event_id = ? and status = \'registered\'')) {
      const eventId = parseInt(params[0]);
      const count = registrations.filter(r => r.event_id === eventId && r.status === 'registered').length;
      return [[{ count }]];
    }
    
    if (sqlLower.includes('insert into registrations')) {
      const newRegistration = {
        id: registrations.length + 1,
        user_id: params[0],
        event_id: params[1],
        registration_date: new Date(),
        status: 'registered'
      };
      registrations.push(newRegistration);
      return [{ insertId: newRegistration.id }];
    }
    
    if (sqlLower.includes('update registrations set status = \'cancelled\'')) {
      const userId = parseInt(params[0]);
      const eventId = parseInt(params[1]);
      const regIndex = registrations.findIndex(r => r.user_id === userId && r.event_id === eventId);
      if (regIndex !== -1) {
        registrations[regIndex].status = 'cancelled';
      }
      return [{ affectedRows: 1 }];
    }
    
    if (sqlLower.includes('update events set current_participants = ? where id = ?')) {
      const participants = parseInt(params[0]);
      const eventId = parseInt(params[1]);
      const eventIndex = events.findIndex(e => e.id === eventId);
      if (eventIndex !== -1) {
        events[eventIndex].current_participants = participants;
      }
      return [{ affectedRows: 1 }];
    }
    
    // Admin queries
    if (sqlLower.includes('count(*) as total_users') && sqlLower.includes('total_students') && sqlLower.includes('total_admins') && sqlLower.includes('from users')) {
      const totalUsers = users.length;
      const totalStudents = users.filter(u => u.role === 'student').length;
      const totalAdmins = users.filter(u => u.role === 'admin').length;
      return [[{ total_users: totalUsers, total_students: totalStudents, total_admins: totalAdmins }]];
    }
    
    if (sqlLower.includes('count(*) as total_events') && sqlLower.includes('active_events') && sqlLower.includes('completed_events') && sqlLower.includes('from events')) {
      const totalEvents = events.length;
      const activeEvents = events.filter(e => e.status === 'active').length;
      const completedEvents = events.filter(e => e.status === 'completed').length;
      return [[{ total_events: totalEvents, active_events: activeEvents, completed_events: completedEvents }]];
    }
    
    if (sqlLower.includes('count(*) as total_registrations') && sqlLower.includes('from registrations')) {
      const totalRegistrations = registrations.length;
      return [[{ total_registrations: totalRegistrations }]];
    }
    
    if (sqlLower.includes('select e.*, u.email as created_by_email from events e left join users u on e.created_by = u.id order by e.created_at desc limit 5')) {
      const recentEvents = events
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5)
        .map(event => ({
          ...event,
          created_by_email: users.find(u => u.id === event.created_by)?.email || 'Unknown'
        }));
      return recentEvents;
    }
    
    if (sqlLower.includes('select r.*, u.email, e.name as event_name from registrations r join users u on r.user_id = u.id join events e on r.event_id = e.id order by r.registration_date desc limit 10')) {
      const recentRegistrations = registrations
        .sort((a, b) => new Date(b.registration_date) - new Date(a.registration_date))
        .slice(0, 10)
        .map(reg => ({
          ...reg,
          email: users.find(u => u.id === reg.user_id)?.email || 'Unknown',
          event_name: events.find(e => e.id === reg.event_id)?.name || 'Unknown'
        }));
      return recentRegistrations;
    }
    
    // Admin event management queries
    if (sqlLower.includes('select e.*') && sqlLower.includes('created_by_email') && sqlLower.includes('registration_count') && sqlLower.includes('from events e') && sqlLower.includes('group by e.id')) {
      const eventsWithStats = events.map(event => ({
        ...event,
        created_by_email: users.find(u => u.id === event.created_by)?.email || 'Unknown',
        registration_count: registrations.filter(r => r.event_id === event.id && r.status === 'registered').length
      })).sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
      return [eventsWithStats];
    }
    
    if (sqlLower.includes('select * from events where id = ?')) {
      const eventId = parseInt(params[0]);
      const event = events.find(e => e.id === eventId);
      return [[event || null]];
    }
    
    if (sqlLower.includes('insert into events')) {
      const newEvent = {
        id: events.length + 1,
        name: params[0],
        description: params[1],
        event_date: new Date(params[2]),
        event_time: params[3],
        location: params[4],
        max_participants: parseInt(params[5]),
        current_participants: 0,
        registration_deadline: new Date(params[6]),
        status: 'active',
        created_by: parseInt(params[7]),
        created_at: new Date()
      };
      events.push(newEvent);
      return [{ insertId: newEvent.id }];
    }
    
    if (sqlLower.includes('update events set name = ?, description = ?, event_date = ?, event_time = ?, location = ?, max_participants = ?, registration_deadline = ?, status = ? where id = ?')) {
      const eventId = parseInt(params[8]);
      const eventIndex = events.findIndex(e => e.id === eventId);
      if (eventIndex !== -1) {
        events[eventIndex] = {
          ...events[eventIndex],
          name: params[0],
          description: params[1],
          event_date: new Date(params[2]),
          event_time: params[3],
          location: params[4],
          max_participants: parseInt(params[5]),
          registration_deadline: new Date(params[6]),
          status: params[7]
        };
      }
      return [{ affectedRows: 1 }];
    }
    
    if (sqlLower.includes('delete from events where id = ?')) {
      const eventId = parseInt(params[0]);
      const eventIndex = events.findIndex(e => e.id === eventId);
      if (eventIndex !== -1) {
        events.splice(eventIndex, 1);
        // Also remove related registrations
        registrations = registrations.filter(r => r.event_id !== eventId);
      }
      return [{ affectedRows: 1 }];
    }
    
    // Admin student management queries
    if (sqlLower.includes('select u.id, u.email, u.created_at, sd.*, count(r.id) as event_count from users u left join student_details sd on u.id = sd.user_id left join registrations r on u.id = r.user_id and r.status = \'registered\' where u.role = \'student\' group by u.id order by u.created_at desc')) {
      const studentsWithStats = users
        .filter(u => u.role === 'student')
        .map(user => {
          const details = studentDetails.find(d => d.user_id === user.id);
          const eventCount = registrations.filter(r => r.user_id === user.id && r.status === 'registered').length;
          return {
            ...user,
            ...details,
            event_count: eventCount
          };
        })
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return [studentsWithStats];
    }
    
    if (sqlLower.includes('select * from users where id = ? and role = "student"')) {
      const userId = parseInt(params[0]);
      const user = users.find(u => u.id === userId && u.role === 'student');
      return [[user || null]];
    }
    
    if (sqlLower.includes('select * from student_details where user_id = ?')) {
      const userId = parseInt(params[0]);
      const details = studentDetails.find(d => d.user_id === userId);
      return [[details || null]];
    }
    
    if (sqlLower.includes('select e.name, e.event_date, r.registration_date, r.status from registrations r join events e on r.event_id = e.id where r.user_id = ? order by r.registration_date desc')) {
      const userId = parseInt(params[0]);
      const userRegistrations = registrations
        .filter(r => r.user_id === userId)
        .map(reg => {
          const event = events.find(e => e.id === reg.event_id);
          return {
            name: event?.name || 'Unknown',
            event_date: event?.event_date,
            registration_date: reg.registration_date,
            status: reg.status
          };
        })
        .sort((a, b) => new Date(b.registration_date) - new Date(a.registration_date));
      return [userRegistrations];
    }
    
    if (sqlLower.includes('delete from users where id = ? and role = "student"')) {
      const userId = parseInt(params[0]);
      const userIndex = users.findIndex(u => u.id === userId && u.role === 'student');
      if (userIndex !== -1) {
        users.splice(userIndex, 1);
        // Also remove related data
        studentDetails = studentDetails.filter(d => d.user_id !== userId);
        registrations = registrations.filter(r => r.user_id !== userId);
      }
      return [{ affectedRows: 1 }];
    }
    
    // Event registrations management
    if (sqlLower.includes('select * from events where id = ?')) {
      const eventId = parseInt(params[0]);
      const event = events.find(e => e.id === eventId);
      return [[event || null]];
    }
    
    if (sqlLower.includes('select r.*, u.email, sd.name, sd.college, sd.branch from registrations r join users u on r.user_id = u.id left join student_details sd on u.id = sd.user_id where r.event_id = ? order by r.registration_date desc')) {
      const eventId = parseInt(params[0]);
      const eventRegistrations = registrations
        .filter(r => r.event_id === eventId)
        .map(reg => {
          const user = users.find(u => u.id === reg.user_id);
          const details = studentDetails.find(d => d.user_id === reg.user_id);
          return {
            ...reg,
            email: user?.email || 'Unknown',
            name: details?.name || 'Unknown',
            college: details?.college || 'Unknown',
            branch: details?.branch || 'Unknown'
          };
        })
        .sort((a, b) => new Date(b.registration_date) - new Date(a.registration_date));
      return [eventRegistrations];
    }
    
    // Fallback for available events queries
    if (sqlLower.includes('select') && sqlLower.includes('events') && sqlLower.includes('current_participants')) {
      const userId = parseInt(params[0]) || 0;
      const userRegisteredEventIds = registrations
        .filter(r => r.user_id === userId && r.status === 'registered')
        .map(r => r.event_id);
      const availableEvents = events
        .filter(e => !userRegisteredEventIds.includes(e.id) && e.status === 'active')
        .map(event => ({
          ...event,
          current_participants: registrations.filter(r => r.event_id === event.id && r.status === 'registered').length
        }));
      return [availableEvents];
    }
    
    // Default return for unmatched queries
    return [[]];
  }
};

module.exports = mockDb;
