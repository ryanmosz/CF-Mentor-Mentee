Office Hours Matching Tool
Product Requirements Document (PRD)

1. Product Overview
   1.1 Purpose
   The OH matching tool is an online platform designed to connect startup founders (Mentees) with subject matter experts (Mentors) through intelligent matching and streamlined scheduling. This tool will replace the existing Union.vc platform with a solution that improves on match quality and user experience while reducing the friction of scheduling meetings.
   1.2 Goals
   Primary Goal: Create a matching system that connects founders with the most relevant mentors based on their specific needs using leading code platforms and user interfaces.
   Secondary Goals:
   Don’t make anyone fill out a profile or select from a list of tags – automatically generate suggested matches between Mentors and Mentees from Airtable (CF Proprietary), LinkedIn, Pitch.vc, company websites, and pitch decks as input for the mentors and mentees
   No surveys or feedback forms - automatically generate reputation scores for mentees and mentors based on passive feedback.
   Use reputation to decide who has access to who – get access to better mentors and mentees by improving your reputation.
   Predict utilization when scheduling office hours and recommend the appropriate frequency to achieve >75% mentor utilization of office hour slots offered
   All meetings automatically have a unique Google Meet link attached for online meetings
   1.3 Success Metrics
   Utilization: >75% mentor utilization of office hour slots offered
   Activity: More total weekly office hour time slots filled after 90 days than with Union.vc
   Distribution: Average number of office hours booked in the first 30 days is better after 90 days than with Union.vc

2. User Personas
   2.1 Primary Users
   All Users
   Edit a profile that includes:
   Name
   Title
   Company
   Email address (required)
   Phone number (optional)
   LinkedIn Profile
   Website
   Additional links
   Can add individual events to their Google Calendar or subscribe to an .ical feed of all of their office hours calendar events.
   Meetings can be canceled by either party and should provide appropriate notice by email. They do not need to be rescheduled - after canceling the mentee can schedule a new meeting the standard way.
   Mentees
   Edit a profile that includes:
   Pitch.vc profile
   Pitch deck and other documents to upload
   Searchable directory of Mentors with personalized recommendations
   Mentees can request one-off office hours with mentors.
   Mentees provide a description of what their goals are for the meeting and any materials they would like the mentor to review in advance.
   Mentees can book pre-scheduled office hour time slots that are open and available
   Mentors
   Edit a profile that includes:
   Default description of what they can help with and what kind of founders they are interested in meeting with.
   Searchable directory of Mentees with personalized recommendations
   One-click to send an email that says, “This mentor wants to meet with you” with a short description of why and a link to their office hours schedule.
   Mentors can pre-schedule one-time, weekly, monthly, or quarterly recurring blocks of time when they are available (primary method used now).
   Mentors provide a description of what they can help with and what kind of founders they are interested in meeting with.
   Each block of time consists of multiple time slots.
   Each time slot can be 15, 20, 30, or 60 minutes long.
   Meetings can be scheduled in person at a predefined location, a custom location, or at an online meeting link
   Mentors can request one-off office hours with mentees.
   2.2 Secondary Users
   Mentor Coordinators
   “Mentor Coordinator” admin role who can provide a white glove service to mentors and mentees by scheduling their office hours sessions for them.
   Needs to be able to see reporting and KPIs similar to what they generate now from Airtable
   2.3 Users to Interview
   Capital Factory Staff
   Mentor Manager Alexys Mathis
   Venture Director Morgan O’Dell
   Venture Principal Nick Spiller
   VP Technology Fred Oliveira
   Mentors
   David Morton
   Cas Milner
   Gordon Daugherty
   Joel Trammell
   Mentees
   ClimateHound: Palmer Fox
   Eve Vehicles: Roger Pecina
   Intellectible: Jesse Lozano
   Buy-It.ai: Mikola Krzeminskii
   Big Sister AI
3. Core Features & Functionality
   3.1 User Authentication & Profiles
   User List
   Master list in Airtable
   Each email must have a record in Airtable in order to login
   Profile Tags/Categories
   Use AI to automatically suggest tags using our exact taxonomy shown here. Differentiate between tags that are “confirmed” by the profile owner or come from Airtable and those that are automatically generated.
   Examples:
   Industries: Advertising, Aerospace, Agriculture & Food Supply, Artificial Intelligence, Automotive, Business Services, Cannabis, Cleantech & Renewable Energy, Computing & Developer Tools, etc (Full list)
   Technologies: 3D Printing, Advanced Materials, Artificial Intelligence, Big Data & Analytics, Biotechnology, Blockchain, Cloud Software & Infrastructure, etc (Full list)
   Stage: Pre-seed, Seed, Series A+, Growth, etc
   3.2 AI-Powered Matching System
   Matching Criteria
   Tag/category overlap (primary factor)
   Company stage relevance
   Geographic preferences (if applicable)
   Reputation scores
   Mentor availability
   3.4 Calendar & Scheduling
   Mentor Availability Management
   Calendar integration for mentors to set available time slots
   Recurring availability patterns (e.g., "Every Tuesday 2-4pm")
   Select duration (15min, 20 min, 30min, 60min options)
   One-off availability additions
   Buffer time settings between sessions
   Automatic timezone handling
   Founder Booking Flow
   View mentor's available time slots
   Add description of goal for meeting
   Confirm booking with calendar invites sent automatically
   Session Management
   Automated email confirmations and reminders
   Virtual meeting links (Google Meet integration)
   3.5 Administrative Controls
   User Management
   Add/remove founders and mentors
   Role assignment and permissions
   Profile moderation and updates
   Invite system for new users
   Platform Management
   Session monitoring and basic editing capabilities
   Cancellation management
   Feedback review and response to issues
   Usage analytics and reporting dashboard
   Data Management
   Export capabilities for session data and feedback
   Integration monitoring with Airtable
   System health and performance metrics

4. Technical Requirements
   4.1 Integration Requirements
   Airtable Integration
   Sync mentee and mentor profiles from existing CF Airtable database
   Maintain data consistency between platforms
   Push session data and feedback back to Airtable for CF records
   Ontology and categorization data: All categorization systems used throughout the platform—including industry classifications, technology lists, company stage definitions, expertise areas, and tag taxonomies—are maintained as structured data within Capital Factory's existing Airtable setup. The platform will dynamically pull these ontologies via the Airtable API to ensure consistency with CF's broader data ecosystem and allow for real-time updates to categorization schemes without requiring platform code changes. This approach ensures that any additions or modifications to CF's taxonomy (such as new industry verticals or expertise areas) are automatically reflected across the matching system.
   Calendar Integration
   Google Calendar and Outlook calendar support
   Two-way sync for availability and bookings
   Automatic meeting invite generation
   Timezone handling and conversion
   Communication Tools
   Email integration for notifications and reminders
   Google Meet API for automatic meeting link generation
   SMS notifications (optional, for urgent reminders)
   4.2 Performance Requirements
   Scalability
   Support for 500+ concurrent users
   Handle 100+ simultaneous bookings
   Response times under 1 seconds for core features
   99.9% uptime requirement
   Data Storage
   Secure storage for user profiles and session data
   GDPR/privacy compliance for user information
   Regular backup and recovery procedures
   Audit trail for administrative actions
   4.3 Security & Compliance
   Access Control
   Role-based permissions (Mentee, Mentor, Manager, Admin)
   Secure authentication system
   Session timeout and re-authentication requirements
   Data Protection
   Encryption for sensitive data (contact info, feedback)
   Privacy controls for mentor/founder visibility
   Compliance with data retention policies
   4.4 Maintenance & Reliability
   Reporting

Error Handling
When errors happen unexpectedly, they should handled gracefully and clear error messages should tell the user what’s going on.
Self-Recovery
The system should be able to recover from power failures, system upgrades, and interruptions in network or other services without human intervention.
Use of third party software
The more we use third party software packages, toolkits, and API’s, the more dependencies we have and the more things that might need to be updated. For that reason we should try to limit the sheer number of different things that might need to be updated or have a security breach.

5. User Experience & Workflows
   5.1 Founder Journey
   Onboarding: Complete profile with company info and current focus areas
   Discovery: View AI-recommended mentors or browse/filter mentor directory
   Selection: Review mentor profiles and select preferred mentor
   Booking: Choose available time slot and provide session context
   Preparation: Receive confirmation and preparation suggestions
   Session: Attend office hours meeting
   Feedback: Complete post-session survey
   Follow-up: Access session notes and next steps (if applicable)
   5.2 Mentor Journey
   Onboarding: Complete expertise profile and set availability preferences
   Availability: Regularly update calendar availability
   Matching: Receive notifications about relevant session requests
   Preparation: Review founder background and session context
   Session: Conduct office hours meeting
   Feedback: Complete post-session survey
   Insights: View feedback and matching effectiveness data
   5.3 Admin Journey
   User Management: Invite new mentors/founders, manage roles
   Monitoring: Review platform usage and session completion rates
   Quality Assurance: Monitor feedback scores and address issues
   Reporting: Generate insights on platform effectiveness and user satisfaction
   Optimization: Use data to improve matching algorithms and user experience

6. Future Considerations
   6.1 External Platform Expansion
   White-label solution for other accelerators/incubators
   Public marketplace for mentor-founder connections
   Premium features and monetization strategies
   Expanded user base management and multi-tenant architecture
   6.2 Advanced Features (Post-MVP)
   Group office hours for multiple founders with one mentor
   Mentor specialization certifications
   Advanced analytics and matching insights
   Integration with fundraising and demo day platforms
   Mobile application for iOS/Android
   6.3 AI Enhancement Opportunities
   Natural language processing for better session context understanding
   Predictive availability modeling for mentors
   Automated session summary generation
   Sentiment analysis on feedback for quality insights

7. Definition of Done
   MVP Launch Criteria
   All core features functional and tested
   Integration with Airtable operational
   50+ mentors onboarded with availability set
   100+ founders onboarded with complete profiles
   Admin dashboard operational with basic analytics
   Post-session feedback system capturing 80%+ response rate
   Documentation complete for users and administrators
   Success Indicators (3 months post-launch)
   Platform adoption exceeds Union usage levels
   Average session rating above 4.0/5.0
   90%+ session completion rate
   Positive feedback from both mentors and founders
   Clear data supporting improved match quality vs. Union platform
