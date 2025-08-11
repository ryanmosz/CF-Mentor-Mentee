# CAPITAL FACTORY - FEATURE ENHANCEMENT IMPLEMENTATION PLAN

## 🎯 FEATURES TO IMPLEMENT

1. **Meeting Location Selection** - Online/In-person/Custom location options
2. **Buffer Time Settings** - Configurable time between mentor meetings
3. **Document/Pitch Deck Upload** - Mentee file uploads for mentor review
4. **Post-Session Feedback System** - Rating and comments after meetings

## 🔧 MULTI-AGENT EXECUTION STRATEGY

### 🚀 AGENT A: Scheduling & Location Features

**Focus:** Meeting location selection + Buffer time settings
**Time Estimate:** 45 minutes

**Responsibilities:**

- Add location selection to booking flow
- Implement buffer time configuration for mentors
- Update scheduling logic and API endpoints
- Create realistic location/scheduling mock data

### 🚀 AGENT B: Content & Feedback Features

**Focus:** Document upload + Post-session feedback
**Time Estimate:** 45 minutes

**Responsibilities:**

- Build document upload system for mentees
- Implement post-session feedback collection
- Create realistic document and feedback mock data
- Integrate feedback into reputation system

## 📱 UI INTEGRATION MAPPING

### 🔧 FEATURE 1: Meeting Location Selection

**Mentee Interface (Port 6002):**

- **Booking Flow (`/book` page):** Add location selection dropdown
  - Options: "Online (Google Meet)", "In-person at Capital Factory", "Custom Location"
  - Custom location shows text input field
  - Default to "Online" for existing meetings

**Mentor Interface (Port 6001):**

- **Availability Settings:** Add preferred meeting locations
- **Booking Requests:** Display mentee's selected location
- **Meeting Cards:** Show location icon and details

**API Changes:**

- Update `/api/bookings` to include `location` and `customLocation` fields
- Add location validation and Google Meet link logic

### 🔧 FEATURE 2: Buffer Time Settings

**Mentor Interface (Port 6001):**

- **Schedule Settings Page:** Add buffer time configuration
  - Dropdown: "No buffer", "5 minutes", "10 minutes", "15 minutes"
  - Explanation text: "Time between meetings for preparation"
  - Apply to all availability blocks

**Scheduling Logic:**

- Update availability calculation to include buffer time
- Block out buffer periods after each booked meeting
- Show buffer time in mentor's schedule view

**API Changes:**

- Add `bufferTimeMinutes` to mentor profiles
- Update scheduling endpoints to respect buffer settings

### 🔧 FEATURE 3: Document/Pitch Deck Upload

**Mentee Interface (Port 6002):**

- **Profile Page:** Add "Documents & Materials" section
  - File upload component (drag & drop + browse)
  - Document list with name, type, upload date
  - Options: Pitch Deck, Business Plan, Product Demo, Financial Projections

**Mentor Interface (Port 6001):**

- **Mentee Profiles:** Show uploaded documents with download/view links
- **Booking Requests:** Display relevant documents for review
- **Meeting Preparation:** Quick access to mentee materials

**Mock Implementation:**

- Simulate file storage with metadata only
- Generate realistic document names and types
- Create preview thumbnails/icons for different file types

### 🔧 FEATURE 4: Post-Session Feedback System

**Both Interfaces (Ports 6001 & 6002):**

- **Meeting Cards:** Add "Leave Feedback" button for completed meetings
- **Feedback Modal:** 5-star rating + comment field + helpful/unhelpful toggle
- **Feedback History:** View given and received feedback

**Integration Points:**

- Trigger feedback prompts 30 minutes after meeting end time
- Update reputation scores based on feedback
- Display aggregate ratings in user profiles

## 📊 HIGH-QUALITY MOCK DATA PLAN

### 🏢 Meeting Locations Data:

```javascript
locations: [
  { type: 'online', name: 'Google Meet', icon: 'video' },
  {
    type: 'in-person',
    name: 'Capital Factory - Main Conference Room',
    icon: 'building',
  },
  {
    type: 'in-person',
    name: 'Capital Factory - The Foundry',
    icon: 'building',
  },
  { type: 'custom', name: 'Starbucks on 6th Street', icon: 'coffee' },
  { type: 'custom', name: 'WeWork Domain', icon: 'briefcase' },
]
```

### 📄 Document Upload Mock Data:

```javascript
documents: [
  {
    name: 'EduTech_PitchDeck_2024.pdf',
    type: 'pitch-deck',
    size: '2.4 MB',
    uploadedAt: '2024-12-15',
  },
  {
    name: 'Financial_Projections_Q1.xlsx',
    type: 'financials',
    size: '856 KB',
    uploadedAt: '2024-12-10',
  },
  {
    name: 'Product_Demo_Video.mp4',
    type: 'demo',
    size: '15.2 MB',
    uploadedAt: '2024-12-08',
  },
  {
    name: 'Business_Plan_Executive_Summary.pdf',
    type: 'business-plan',
    size: '1.1 MB',
    uploadedAt: '2024-12-05',
  },
]
```

### ⭐ Feedback Mock Data:

```javascript
feedback: [
  {
    rating: 5,
    comment:
      'Incredibly insightful session on scaling engineering teams. Sarah provided actionable advice on hiring senior developers and structuring technical interviews.',
    helpful: true,
  },
  {
    rating: 4,
    comment:
      'Great discussion about technical debt management. Would have liked more time to dive into specific architectural decisions.',
    helpful: true,
  },
  {
    rating: 5,
    comment:
      "Mike's experience with growth metrics was exactly what we needed. Clear next steps for improving our conversion funnel.",
    helpful: true,
  },
]
```

### ⏰ Buffer Time Examples:

- Sarah Chen: 10 minutes (busy executive needs prep time)
- Mike Rodriguez: 5 minutes (efficient back-to-back meetings)
- Jennifer Kim: 15 minutes (thorough preparation for financial discussions)

## 🎯 EXECUTION TIMELINE

### Phase 1: Agent A - Scheduling Features (45 minutes)

1. **Meeting Location Selection (25 minutes)**
   - Add location dropdown to booking flow
   - Update booking API and validation
   - Create location mock data and UI components

2. **Buffer Time Settings (20 minutes)**
   - Add buffer configuration to mentor settings
   - Update scheduling logic and availability calculation
   - Create buffer time mock data

### Phase 2: Agent B - Content Features (45 minutes)

1. **Document Upload System (25 minutes)**
   - Build file upload UI component
   - Create document management system
   - Generate realistic document mock data

2. **Post-Session Feedback (20 minutes)**
   - Create feedback collection modal
   - Integrate with reputation system
   - Generate authentic feedback mock data

### Phase 3: Integration Testing (15 minutes)

- Test all features together
- Verify UI consistency across both ports
- Ensure mock data feels realistic for demo

## 🎯 SUCCESS CRITERIA

**Demo Readiness:**

- [ ] Mentees can select meeting locations when booking
- [ ] Mentors can configure buffer time between meetings
- [ ] Mentees can upload/manage documents in their profiles
- [ ] Both users can leave feedback after completed meetings
- [ ] All mock data feels authentic and professional
- [ ] Features integrate seamlessly with existing UI

**Technical Quality:**

- [ ] API endpoints properly handle new data fields
- [ ] UI components are responsive and polished
- [ ] Error handling for edge cases implemented
- [ ] Mock data generates consistently across refreshes

**Total Time Estimate: 90 minutes + 15 minutes testing = 1 hour 45 minutes**

## 🚀 READY FOR AGENT DEPLOYMENT

Current project state committed to git (commit fc97bf9).
Both Docker ports operational: 6001 (mentor) & 6002 (mentee).
Base platform fully functional and demo-ready.
Enhancement features will add significant demo polish and completeness.
