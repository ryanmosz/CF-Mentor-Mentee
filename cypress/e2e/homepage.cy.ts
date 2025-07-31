describe('Homepage', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should display the homepage correctly', () => {
    cy.contains('Capital Factory')
    cy.contains('Mentor Network')
    cy.contains('Find Mentors')
    cy.contains('Create Profile')
  })

  it('should have working navigation links', () => {
    cy.get('a[href="/matches"]').should('be.visible')
    cy.get('a[href="/profile/edit"]').should('be.visible')
  })

  it('should display feature cards', () => {
    cy.contains('AI Matching')
    cy.contains('Easy Scheduling')
    cy.contains('Quality Network')
  })

  it('should have proper page metadata', () => {
    cy.title().should('contain', 'Capital Factory')
  })
})

describe('API Health Check', () => {
  it('should return healthy status', () => {
    cy.request('/api/health').then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('status', 'healthy')
      expect(response.body).to.have.property('services')
    })
  })
})
