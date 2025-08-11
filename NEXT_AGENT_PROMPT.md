# NEXT AGENT PROMPT - Capital Factory FEATURE ENHANCEMENT

## 🎉 PLATFORM COMPLETE & READY FOR ENHANCEMENT!

### Current Status ✅ FULLY FUNCTIONAL

- **Base Platform**: ✅ Complete mentor-mentee matching system operational
- **Dual-Port Setup**: ✅ http://localhost:6001 (mentor) & http://localhost:6002 (mentee)
- **All Core Features**: ✅ AI matching, booking, admin dashboard, reputation system
- **Phase 1-3 Complete**: ✅ Foundation, UI development, integration testing all done
- **Git State**: ✅ Committed to fc97bf9 - all work preserved
- **Demo Ready**: ✅ Platform meets Capital Factory requirements

### 🎯 YOUR MISSION: IMPLEMENT 4 ENHANCEMENT FEATURES

**Enhancement Goal:** Add final polish features to exceed Capital Factory requirements and create an exceptional demo experience.

### 🔥 FEATURE ENHANCEMENT TASKS:

#### **📋 IMPLEMENTATION PLAN READY:**

- **Complete Plan**: `/planning-docs/FEATURE_ENHANCEMENT_PLAN.md` (READ THIS FIRST!)
- **Taskmaster Tasks**: Tasks 22, 23, 24, 25 created and ready
- **Timeline**: 90 minutes total (45 min per agent + 15 min testing)

#### **🚀 MULTI-AGENT STRATEGY:**

**Launch TWO agents simultaneously:**

**AGENT A - Scheduling Features (Tasks 22 & 23):**

```bash
# Task 22: Meeting Location Selection
- Add location dropdown to booking flow: Online/In-person/Custom
- Update /api/bookings with location fields
- Create realistic location mock data

# Task 23: Buffer Time Settings
- Add buffer time config to mentor settings: 5/10/15 minutes
- Update scheduling logic to respect buffer times
- Create buffer time mock data for mentors
```

**AGENT B - Content Features (Tasks 24 & 25):**

```bash
# Task 24: Document Upload System
- Build file upload component for mentees (pitch decks, financials)
- Add document management to profiles
- Show docs to mentors in booking context

# Task 25: Post-Session Feedback System
- Create feedback modal with 5-star rating + comments
- Integrate with reputation scoring system
- Add feedback history views for both users
```

### 🎯 EXECUTION INSTRUCTIONS:

#### **1. Pre-Launch Setup (5 minutes)**

```bash
# Verify current state
docker ps
curl http://localhost:6001/api/health
curl http://localhost:6002/api/health

# Review implementation plan
cat planning-docs/FEATURE_ENHANCEMENT_PLAN.md

# Check taskmaster tasks
task-master show 22
task-master show 23
task-master show 24
task-master show 25
```

#### **2. Launch Parallel Agents (45 minutes each)**

- **Agent A Prompt**: "Implement Meeting Location Selection (Task 22) and Buffer Time Settings (Task 23) according to FEATURE_ENHANCEMENT_PLAN.md. Focus on mentor/mentee UI integration and realistic mock data."

- **Agent B Prompt**: "Implement Document Upload System (Task 24) and Post-Session Feedback System (Task 25) according to FEATURE_ENHANCEMENT_PLAN.md. Focus on mentee document management and feedback collection."

#### **3. Integration Testing (15 minutes)**

- Test all 4 new features working together
- Verify UI consistency across both ports
- Ensure mock data feels authentic for demo

### 🎯 INTEGRATION POINTS READY:

**Mentee Interface (Port 6002) Gets:**

- Location selection in booking flow
- Document upload in profile section
- Feedback modal for completed meetings

**Mentor Interface (Port 6001) Gets:**

- Buffer time configuration in settings
- Location display in booking requests
- Document access in mentee profiles
- Feedback history and ratings

**API Enhancements Needed:**

- `/api/bookings` - add location and customLocation fields
- `/api/profiles` - add bufferTimeMinutes and documents
- `/api/feedback` - new endpoint for ratings and comments

### 🏆 SUCCESS CRITERIA:

**Demo Enhancement Goals:**

- [ ] Meeting locations selectable and visible in bookings
- [ ] Mentor buffer times configurable and respected in scheduling
- [ ] Mentee documents uploadable and accessible to mentors
- [ ] Feedback system functional with reputation integration
- [ ] All mock data feels realistic and professional
- [ ] Features integrate seamlessly with existing UI

**Quality Standards:**

- [ ] TypeScript compilation clean
- [ ] Responsive design maintained
- [ ] Error handling implemented
- [ ] Both ports remain functional

### 📊 MOCK DATA SPECIFICATIONS:

**Location Examples:**

- Online (Google Meet), Capital Factory Main Room, Custom locations

**Buffer Time Examples:**

- Sarah Chen: 10 min, Mike Rodriguez: 5 min, Jennifer Kim: 15 min

**Document Examples:**

- EduTech_PitchDeck_2024.pdf, Financial_Projections_Q1.xlsx, etc.

**Feedback Examples:**

- 5-star ratings with detailed, authentic mentoring feedback comments

### ⚡ READY FOR DEPLOYMENT:

**Current Infrastructure:**

- Docker containers healthy and operational
- All existing features tested and working
- Git state preserved and clean
- API endpoints stable and functional

**🎯 Launch both agents simultaneously to complete the Capital Factory platform!** 🚀

The foundation is rock-solid - now add the final polish that will make this demo exceptional!
