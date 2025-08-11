/**
 * End-to-End User Workflow Tests
 * Tests complete user journeys through the application UI
 */

describe('User Workflows E2E', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  describe('User Registration and Onboarding', () => {
    it('should complete mentee registration and onboarding flow', () => {
      // Navigate to registration
      cy.get('[data-testid="register-button"]').click();
      
      // Fill registration form
      cy.get('[data-testid="email-input"]').type('e2e.mentee@test.com');
      cy.get('[data-testid="password-input"]').type('SecurePassword123!');
      cy.get('[data-testid="name-input"]').type('E2E Test Mentee');
      cy.get('[data-testid="role-select"]').select('mentee');
      
      // Submit registration
      cy.get('[data-testid="register-submit"]').click();
      
      // Should redirect to onboarding
      cy.url().should('include', '/onboarding');
      
      // Complete profile setup
      cy.get('[data-testid="bio-textarea"]').type(
        'I am a startup CEO looking for mentorship in scaling my technology company.'
      );
      cy.get('[data-testid="experience-select"]').select('Mid-level');
      cy.get('[data-testid="location-input"]').type('Austin, TX');
      
      // Add tags
      cy.get('[data-testid="tags-input"]').type('startup{enter}');
      cy.get('[data-testid="tags-input"]').type('technology{enter}');
      cy.get('[data-testid="tags-input"]').type('scaling{enter}');
      
      // Set preferences
      cy.get('[data-testid="meeting-types-video"]').check();
      cy.get('[data-testid="meeting-types-phone"]').check();
      cy.get('[data-testid="session-length-30"]').check();
      cy.get('[data-testid="session-length-60"]').check();
      
      // Continue to next step
      cy.get('[data-testid="onboarding-continue"]').click();
      
      // Set availability
      cy.get('[data-testid="availability-monday"]').check();
      cy.get('[data-testid="monday-start-time"]').select('09:00');
      cy.get('[data-testid="monday-end-time"]').select('12:00');
      
      cy.get('[data-testid="availability-wednesday"]').check();
      cy.get('[data-testid="wednesday-start-time"]').select('14:00');
      cy.get('[data-testid="wednesday-end-time"]').select('17:00');
      
      // Complete onboarding
      cy.get('[data-testid="complete-onboarding"]').click();
      
      // Should redirect to dashboard
      cy.url().should('include', '/dashboard');
      cy.get('[data-testid="welcome-message"]').should('be.visible');
      cy.get('[data-testid="profile-completeness"]').should('contain', '%');
    });

    it('should complete mentor registration with expertise setup', () => {
      // Navigate to registration
      cy.get('[data-testid="register-button"]').click();
      
      // Fill mentor registration
      cy.get('[data-testid="email-input"]').type('e2e.mentor@test.com');
      cy.get('[data-testid="password-input"]').type('SecurePassword123!');
      cy.get('[data-testid="name-input"]').type('E2E Test Mentor');
      cy.get('[data-testid="role-select"]').select('mentor');
      
      cy.get('[data-testid="register-submit"]').click();
      cy.url().should('include', '/onboarding');
      
      // Mentor-specific onboarding
      cy.get('[data-testid="bio-textarea"]').type(
        'Senior VP of Engineering with 15+ years experience scaling tech teams from startup to IPO.'
      );
      cy.get('[data-testid="experience-select"]').select('Senior');
      cy.get('[data-testid="company-input"]').type('Tech Unicorn Inc.');
      cy.get('[data-testid="title-input"]').type('VP of Engineering');
      
      // Add expertise areas
      cy.get('[data-testid="expertise-input"]').type('technical-leadership{enter}');
      cy.get('[data-testid="expertise-input"]').type('team-scaling{enter}');
      cy.get('[data-testid="expertise-input"]').type('system-architecture{enter}');
      
      // Set mentoring preferences
      cy.get('[data-testid="max-mentees"]').type('5');
      cy.get('[data-testid="mentoring-style-1on1"]').check();
      cy.get('[data-testid="mentoring-style-group"]').check();
      
      cy.get('[data-testid="onboarding-continue"]').click();
      
      // Set availability (mentor has more slots)
      cy.get('[data-testid="availability-monday"]').check();
      cy.get('[data-testid="availability-tuesday"]').check();
      cy.get('[data-testid="availability-thursday"]').check();
      
      cy.get('[data-testid="complete-onboarding"]').click();
      
      // Should see mentor dashboard
      cy.url().should('include', '/dashboard');
      cy.get('[data-testid="mentor-dashboard"]').should('be.visible');
      cy.get('[data-testid="mentee-requests"]').should('be.visible');
    });
  });

  describe('Matching and Connection Flow', () => {
    beforeEach(() => {
      // Login as mentee
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('alex.thompson@edutechco.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
      cy.url().should('include', '/dashboard');
    });

    it('should find and connect with mentors', () => {
      // Navigate to matching
      cy.get('[data-testid="find-mentors"]').click();
      cy.url().should('include', '/matching');
      
      // Set preferences
      cy.get('[data-testid="industry-filter"]').select('Technology');
      cy.get('[data-testid="experience-filter"]').select('Senior');
      cy.get('[data-testid="location-filter"]').type('Austin');
      
      // Add specific tags
      cy.get('[data-testid="tags-filter"]').type('engineering{enter}');
      cy.get('[data-testid="tags-filter"]').type('leadership{enter}');
      
      // Get matches
      cy.get('[data-testid="find-matches-button"]').click();
      
      // Should show loading then results
      cy.get('[data-testid="matching-loader"]').should('be.visible');
      cy.get('[data-testid="matching-loader"]').should('not.exist');
      cy.get('[data-testid="match-results"]').should('be.visible');
      
      // Should have match cards
      cy.get('[data-testid="match-card"]').should('have.length.greaterThan', 0);
      
      // View first match details
      cy.get('[data-testid="match-card"]').first().click();
      cy.get('[data-testid="match-details-modal"]').should('be.visible');
      cy.get('[data-testid="match-score"]').should('be.visible');
      cy.get('[data-testid="match-reasons"]').should('be.visible');
      
      // Express interest
      cy.get('[data-testid="express-interest-button"]').click();
      cy.get('[data-testid="interest-sent-message"]').should('be.visible');
      
      // Close modal
      cy.get('[data-testid="close-modal"]').click();
      
      // Check that match status updated
      cy.get('[data-testid="match-card"]').first()
        .find('[data-testid="match-status"]')
        .should('contain', 'Interest Sent');
    });

    it('should handle match responses and connections', () => {
      // Navigate to connections
      cy.get('[data-testid="nav-connections"]').click();
      cy.url().should('include', '/connections');
      
      // Should show pending matches
      cy.get('[data-testid="pending-matches"]').should('be.visible');
      cy.get('[data-testid="pending-match-card"]').should('have.length.greaterThan', 0);
      
      // Simulate mentor acceptance (in real test, this would be done by mentor)
      // For E2E test, we'll check if connection shows up
      cy.get('[data-testid="active-connections"]').should('be.visible');
      
      // If there are active connections, test booking flow
      cy.get('[data-testid="connection-card"]').first().within(() => {
        cy.get('[data-testid="book-session-button"]').click();
      });
      
      // Should open booking modal
      cy.get('[data-testid="booking-modal"]').should('be.visible');
    });
  });

  describe('Booking and Session Management', () => {
    beforeEach(() => {
      // Login as mentee
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('alex.thompson@edutechco.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
    });

    it('should create and manage booking sessions', () => {
      // Navigate to booking
      cy.get('[data-testid="nav-bookings"]').click();
      cy.url().should('include', '/bookings');
      
      // Create new booking
      cy.get('[data-testid="create-booking-button"]').click();
      cy.get('[data-testid="booking-form"]').should('be.visible');
      
      // Select mentor
      cy.get('[data-testid="mentor-select"]').select('Sarah Chen');
      
      // Select date and time
      cy.get('[data-testid="date-picker"]').click();
      // Select tomorrow
      cy.get('[data-testid="date-tomorrow"]').click();
      
      cy.get('[data-testid="time-slot-1000"]').click(); // 10:00 AM
      cy.get('[data-testid="duration-60"]').click(); // 1 hour
      
      // Fill session details
      cy.get('[data-testid="agenda-input"]').type(
        'Discuss scaling engineering teams and technical leadership strategies'
      );
      cy.get('[data-testid="notes-textarea"]').type(
        'This is our first session. I would like to focus on building high-performing teams.'
      );
      
      // Select meeting type
      cy.get('[data-testid="meeting-type-video"]').check();
      
      // Submit booking
      cy.get('[data-testid="submit-booking"]').click();
      
      // Should show confirmation
      cy.get('[data-testid="booking-confirmation"]').should('be.visible');
      cy.get('[data-testid="booking-id"]').should('be.visible');
      
      // Should appear in bookings list
      cy.get('[data-testid="upcoming-bookings"]').should('contain', 'Sarah Chen');
      cy.get('[data-testid="booking-status"]').should('contain', 'Confirmed');
    });

    it('should handle booking modifications and cancellations', () => {
      // Navigate to bookings
      cy.get('[data-testid="nav-bookings"]').click();
      
      // Find an upcoming booking
      cy.get('[data-testid="upcoming-booking"]').first().click();
      cy.get('[data-testid="booking-details"]').should('be.visible');
      
      // Modify booking
      cy.get('[data-testid="modify-booking"]').click();
      cy.get('[data-testid="agenda-input"]').clear().type(
        'Updated agenda: Focus on system architecture and scalability'
      );
      cy.get('[data-testid="save-changes"]').click();
      
      // Should show success message
      cy.get('[data-testid="modification-success"]').should('be.visible');
      
      // Test cancellation
      cy.get('[data-testid="cancel-booking"]').click();
      cy.get('[data-testid="cancel-confirmation-modal"]').should('be.visible');
      cy.get('[data-testid="cancellation-reason"]').select('Schedule conflict');
      cy.get('[data-testid="confirm-cancellation"]').click();
      
      // Should update status
      cy.get('[data-testid="booking-status"]').should('contain', 'Cancelled');
    });
  });

  describe('Feedback and Rating System', () => {
    beforeEach(() => {
      // Login as mentee
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('alex.thompson@edutechco.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
    });

    it('should submit session feedback and ratings', () => {
      // Navigate to completed sessions
      cy.get('[data-testid="nav-bookings"]').click();
      cy.get('[data-testid="completed-sessions-tab"]').click();
      
      // Find session needing feedback
      cy.get('[data-testid="pending-feedback-session"]').first().within(() => {
        cy.get('[data-testid="provide-feedback"]').click();
      });
      
      // Fill feedback form
      cy.get('[data-testid="feedback-modal"]').should('be.visible');
      
      // Rate the session
      cy.get('[data-testid="overall-rating-5"]').click();
      cy.get('[data-testid="helpfulness-rating-5"]').click();
      cy.get('[data-testid="preparation-rating-4"]').click();
      
      // Written feedback
      cy.get('[data-testid="feedback-text"]').type(
        'Excellent session! Sarah provided great insights on scaling engineering teams. ' +
        'Her experience with similar companies was invaluable. Highly recommend!'
      );
      
      // Select topics covered
      cy.get('[data-testid="topic-technical-leadership"]').check();
      cy.get('[data-testid="topic-team-scaling"]').check();
      cy.get('[data-testid="topic-career-growth"]').check();
      
      // Would recommend
      cy.get('[data-testid="would-recommend-yes"]').check();
      
      // Submit feedback
      cy.get('[data-testid="submit-feedback"]').click();
      
      // Should show success message
      cy.get('[data-testid="feedback-submitted"]').should('be.visible');
      
      // Session should update to show feedback submitted
      cy.get('[data-testid="feedback-status"]').should('contain', 'Feedback Submitted');
    });

    it('should display reputation and ratings on profiles', () => {
      // Navigate to mentor profiles
      cy.get('[data-testid="nav-find-mentors"]').click();
      cy.get('[data-testid="mentor-card"]').first().click();
      
      // Should show mentor profile with ratings
      cy.get('[data-testid="mentor-profile"]').should('be.visible');
      cy.get('[data-testid="overall-rating"]').should('be.visible');
      cy.get('[data-testid="rating-stars"]').should('be.visible');
      cy.get('[data-testid="total-sessions"]').should('be.visible');
      
      // Should show recent feedback
      cy.get('[data-testid="recent-feedback"]').should('be.visible');
      cy.get('[data-testid="feedback-card"]').should('have.length.greaterThan', 0);
      
      // Should show expertise areas with ratings
      cy.get('[data-testid="expertise-ratings"]').should('be.visible');
    });
  });

  describe('Profile Management', () => {
    beforeEach(() => {
      // Login as user
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('sarah.chen@techstartup.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
    });

    it('should update profile information', () => {
      // Navigate to profile
      cy.get('[data-testid="nav-profile"]').click();
      cy.url().should('include', '/profile');
      
      // Edit profile
      cy.get('[data-testid="edit-profile"]').click();
      
      // Update bio
      cy.get('[data-testid="bio-textarea"]').clear().type(
        'Updated: Senior VP of Engineering with 15+ years experience in scaling technology teams. ' +
        'Specialized in technical leadership, system architecture, and building high-performing engineering cultures.'
      );
      
      // Update location
      cy.get('[data-testid="location-input"]').clear().type('Austin, TX (Remote Friendly)');
      
      // Add new tags
      cy.get('[data-testid="add-tag"]').click();
      cy.get('[data-testid="new-tag-input"]').type('remote-leadership{enter}');
      
      // Update mentoring preferences
      cy.get('[data-testid="max-mentees"]').clear().type('7');
      cy.get('[data-testid="session-preference-group"]').check();
      
      // Save changes
      cy.get('[data-testid="save-profile"]').click();
      
      // Should show success message
      cy.get('[data-testid="profile-updated"]').should('be.visible');
      
      // Verify changes are reflected
      cy.get('[data-testid="profile-bio"]').should('contain', 'Updated:');
      cy.get('[data-testid="profile-location"]').should('contain', 'Remote Friendly');
      cy.get('[data-testid="profile-tags"]').should('contain', 'remote-leadership');
    });

    it('should manage availability schedule', () => {
      // Navigate to availability
      cy.get('[data-testid="nav-availability"]').click();
      
      // Update availability
      cy.get('[data-testid="edit-availability"]').click();
      
      // Modify existing slots
      cy.get('[data-testid="monday-slot"]').within(() => {
        cy.get('[data-testid="start-time"]').select('08:00');
        cy.get('[data-testid="end-time"]').select('13:00');
      });
      
      // Add new availability slot
      cy.get('[data-testid="add-slot"]').click();
      cy.get('[data-testid="new-slot-day"]').select('Friday');
      cy.get('[data-testid="new-slot-start"]').select('14:00');
      cy.get('[data-testid="new-slot-end"]').select('18:00');
      cy.get('[data-testid="save-new-slot"]').click();
      
      // Save availability changes
      cy.get('[data-testid="save-availability"]').click();
      
      // Should show updated schedule
      cy.get('[data-testid="availability-calendar"]').should('contain', 'Friday');
    });
  });

  describe('Dashboard and Analytics', () => {
    it('should display mentee dashboard with key metrics', () => {
      // Login as mentee
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('alex.thompson@edutechco.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
      
      // Should show mentee dashboard
      cy.get('[data-testid="mentee-dashboard"]').should('be.visible');
      
      // Check key metrics
      cy.get('[data-testid="total-sessions"]').should('be.visible');
      cy.get('[data-testid="active-connections"]').should('be.visible');
      cy.get('[data-testid="upcoming-sessions"]').should('be.visible');
      
      // Check recent activity
      cy.get('[data-testid="recent-activity"]').should('be.visible');
      cy.get('[data-testid="activity-item"]').should('have.length.greaterThan', 0);
      
      // Check recommendations
      cy.get('[data-testid="recommended-mentors"]').should('be.visible');
    });

    it('should display mentor dashboard with mentee management', () => {
      // Login as mentor
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('sarah.chen@techstartup.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
      
      // Should show mentor dashboard
      cy.get('[data-testid="mentor-dashboard"]').should('be.visible');
      
      // Check mentor-specific metrics
      cy.get('[data-testid="total-mentees"]').should('be.visible');
      cy.get('[data-testid="sessions-this-month"]').should('be.visible');
      cy.get('[data-testid="average-rating"]').should('be.visible');
      
      // Check mentee requests
      cy.get('[data-testid="pending-requests"]').should('be.visible');
      
      // Check upcoming sessions
      cy.get('[data-testid="upcoming-sessions"]').should('be.visible');
      
      // Check performance insights
      cy.get('[data-testid="performance-insights"]').should('be.visible');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle network errors gracefully', () => {
      // Simulate network failure
      cy.intercept('GET', '/api/**', { forceNetworkError: true }).as('networkError');
      
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('test@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
      
      // Should show error message
      cy.get('[data-testid="network-error"]').should('be.visible');
      cy.get('[data-testid="retry-button"]').should('be.visible');
    });

    it('should handle validation errors in forms', () => {
      cy.visit('/register');
      
      // Submit form with invalid data
      cy.get('[data-testid="email-input"]').type('invalid-email');
      cy.get('[data-testid="password-input"]').type('123'); // Too short
      cy.get('[data-testid="register-submit"]').click();
      
      // Should show validation errors
      cy.get('[data-testid="email-error"]').should('contain', 'valid email');
      cy.get('[data-testid="password-error"]').should('contain', 'at least');
    });

    it('should handle session timeout', () => {
      // Login normally
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('test@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-submit"]').click();
      
      // Simulate expired session
      cy.intercept('GET', '/api/**', { statusCode: 401 }).as('sessionExpired');
      
      cy.get('[data-testid="nav-profile"]').click();
      
      // Should redirect to login
      cy.url().should('include', '/login');
      cy.get('[data-testid="session-expired-message"]').should('be.visible');
    });
  });

  describe('Responsive Design', () => {
    it('should work on mobile devices', () => {
      cy.viewport('iphone-x');
      
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').should('be.visible');
      cy.get('[data-testid="password-input"]').should('be.visible');
      cy.get('[data-testid="login-submit"]').should('be.visible');
      
      // Test mobile navigation
      cy.get('[data-testid="mobile-menu-button"]').click();
      cy.get('[data-testid="mobile-nav"]').should('be.visible');
    });

    it('should work on tablet devices', () => {
      cy.viewport('ipad-2');
      
      cy.visit('/');
      cy.get('[data-testid="hero-section"]').should('be.visible');
      cy.get('[data-testid="features-section"]').should('be.visible');
    });
  });
});
