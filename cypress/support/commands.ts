/// <reference types="cypress" />

// Custom commands for Capital Factory platform
declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>
      seedDatabase(): Chainable<void>
    }
  }
}

// Login command
Cypress.Commands.add('login', (email, password) => {
  cy.visit('/login')
  cy.get('[data-cy=email-input]').type(email)
  cy.get('[data-cy=password-input]').type(password)
  cy.get('[data-cy=login-button]').click()
})

// Database seeding command
Cypress.Commands.add('seedDatabase', () => {
  cy.request('POST', '/api/test/seed')
})

export {}
