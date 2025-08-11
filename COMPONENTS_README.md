# Capital Factory Platform - UI Components

## Overview

This document outlines the essential UI components created for the Capital Factory mentor-mentee matching platform. All components are built with TypeScript, Tailwind CSS, and are designed to be responsive and accessible.

## Component Structure

```
components/
├── layout/
│   ├── Header.tsx           # Main navigation header
│   └── Sidebar.tsx          # Application sidebar
├── profile/
│   └── ProfileCard.tsx      # User profile display card
├── matching/
│   └── MatchCard.tsx        # AI match display card
├── ui/                      # Reusable UI primitives
│   ├── avatar.tsx
│   ├── badge.tsx
│   ├── button.tsx
│   ├── card.tsx
│   ├── dropdown-menu.tsx
│   ├── input.tsx
│   └── index.ts             # Barrel exports
└── examples/
    └── ComponentShowcase.tsx # Demo page for all components
```

## Core Components

### 1. Header (`components/layout/Header.tsx`)

Main navigation component with:
- Company branding and logo
- Global search functionality
- User avatar with dropdown menu
- Notification bell
- Responsive mobile menu toggle
- Role-based authentication states

**Props:**
- `user` - Current user object with name, email, role, avatar
- `onMenuClick` - Mobile menu toggle handler
- `className` - Additional CSS classes

**Features:**
- Mobile-responsive design
- Dropdown user menu with profile/settings/logout
- Search bar (desktop) with mobile search button
- Notification system ready
- Authentication state handling

### 2. Sidebar (`components/layout/Sidebar.tsx`)

Application navigation sidebar with:
- Role-based navigation items
- Active route highlighting
- Badge support for notifications
- Mobile overlay/drawer functionality
- Help section with support CTA

**Props:**
- `isOpen` - Controls sidebar visibility (mobile)
- `onClose` - Close handler for mobile overlay
- `userRole` - User role for filtering navigation items
- `className` - Additional CSS classes

**Features:**
- Auto-hides admin routes for non-admin users
- Mobile-first responsive design
- Active state highlighting
- Notification badges on menu items
- Built-in help section

### 3. ProfileCard (`components/profile/ProfileCard.tsx`)

User profile display card with multiple variants:
- **Default** - Full profile with bio, tags, stats, actions
- **Compact** - Condensed version for lists
- **Detailed** - Extended information display

**Props:**
- `profile` - Profile data object
- `variant` - Display variant ('default' | 'compact' | 'detailed')
- `showActions` - Toggle action buttons
- `onMessage` - Message button handler
- `onConnect` - Connect button handler
- `onViewProfile` - View profile handler
- `className` - Additional CSS classes

**Features:**
- Availability status indicator
- Star ratings and review counts
- Skill/expertise tags
- Response time and session statistics
- LinkedIn integration ready
- Comprehensive action buttons

### 4. MatchCard (`components/matching/MatchCard.tsx`)

AI-powered match display with multiple variants:
- **Default** - Full match details with compatibility breakdown
- **Compact** - Condensed for match lists
- **Swipe** - Tinder-style card for mobile swiping

**Props:**
- `match` - Complete match data with profile and scoring
- `variant` - Display variant ('default' | 'compact' | 'swipe')
- `onAccept` - Accept match handler
- `onReject` - Reject match handler
- `onMessage` - Message handler
- `onViewProfile` - View profile handler
- `className` - Additional CSS classes

**Features:**
- AI compatibility scoring with color-coded percentages
- Detailed compatibility breakdown (tags, stage, reputation, availability)
- Match reasoning explanations
- Status tracking (pending, accepted, rejected, connected)
- Action buttons based on current status
- Swipe interface for mobile

## UI Primitives (`components/ui/`)

### Avatar
- Radix UI-based avatar component
- Image with fallback initials
- Multiple sizes and variants

### Badge
- Status and tag indicators
- Multiple variants (default, secondary, destructive, outline)
- Size variants available

### Button
- Primary UI button component
- Multiple variants and sizes
- Icon support and loading states

### Card
- Container component with header, content, footer
- Consistent styling and spacing
- Flexible layout system

### Dropdown Menu
- Radix UI-based dropdown
- Keyboard navigation
- Portal-based rendering

### Input
- Form input component
- Focus and error states
- Consistent styling

## Design System

### Color Scheme
- Primary: Orange (#EA580C) - Capital Factory brand
- Secondary: Gray scale for text and backgrounds
- Success: Green for positive actions
- Warning: Yellow for pending states
- Error: Red for negative actions

### Typography
- Font: Inter (system fallback)
- Sizes: text-xs to text-3xl
- Weights: normal, medium, semibold, bold

### Spacing
- Consistent 4px base unit
- Components use Tailwind spacing scale
- Responsive padding and margins

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- All components adapt to screen size

## Accessibility Features

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Focus indicators on all controls
- Logical tab order

### Screen Reader Support
- ARIA labels and descriptions
- Semantic HTML structure
- Role attributes where needed

### Color Contrast
- WCAG AA compliant color combinations
- Status indicated through icons and text, not just color

## API Integration Ready

### Data Interfaces
All components accept properly typed data interfaces:

```typescript
// Example profile interface
interface ProfileData {
  id: string
  name: string
  title: string
  company: string
  location: string
  avatar?: string
  bio: string
  tags: string[]
  rating: number
  reviewCount: number
  responseTime: string
  availability: 'available' | 'busy' | 'away'
}
```

### Event Handlers
Components expose callback props for all user interactions:
- `onMessage` - Start conversation
- `onConnect` - Request connection
- `onAccept`/`onReject` - Match actions
- `onViewProfile` - Navigate to detailed view

## Usage Examples

### Basic Header Implementation
```tsx
import { Header } from '@/components/layout/Header'

<Header
  user={{
    id: '1',
    name: 'John Smith',
    email: 'john@example.com',
    role: 'mentor'
  }}
  onMenuClick={() => setSidebarOpen(!sidebarOpen)}
/>
```

### Profile Card in a Grid
```tsx
import { ProfileCard } from '@/components/profile/ProfileCard'

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {profiles.map(profile => (
    <ProfileCard
      key={profile.id}
      profile={profile}
      onConnect={handleConnect}
      onMessage={handleMessage}
    />
  ))}
</div>
```

### Match Card with Actions
```tsx
import { MatchCard } from '@/components/matching/MatchCard'

<MatchCard
  match={match}
  onAccept={(id) => acceptMatch(id)}
  onReject={(id) => rejectMatch(id)}
  onMessage={(profileId) => startConversation(profileId)}
/>
```

## Demo Page

A comprehensive showcase of all components is available at:
`components/examples/ComponentShowcase.tsx`

This demo page includes:
- All component variants
- Interactive examples
- Proper prop usage
- Mock data for testing

## Dependencies

### Required Packages
- `@radix-ui/react-avatar`
- `@radix-ui/react-dropdown-menu`
- `class-variance-authority`
- `clsx`
- `lucide-react`
- `tailwind-merge`

### Peer Dependencies
- `react` ^18.0.0
- `next` ^14.0.0
- `tailwindcss` ^3.0.0

## Development Notes

### File Organization
- Each component in its own file
- Barrel exports in `ui/index.ts`
- Co-located with related components

### TypeScript
- Strict typing on all props and data
- Proper interface definitions
- Generic types where appropriate

### Performance
- React.forwardRef for proper ref forwarding
- Memoization opportunities identified
- Lazy loading ready for large lists

### Testing Ready
- Components designed for easy testing
- Mock data interfaces provided
- Event handlers easily mockable

### Future Enhancements
- Animation/transition support with Framer Motion
- Dark mode theme support
- Additional variants and sizes
- Internationalization support
- Advanced filtering and search
