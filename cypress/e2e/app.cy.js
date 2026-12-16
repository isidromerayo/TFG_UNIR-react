describe('Navigation', () => {
    it('should navigate to the home page', () => {
      // Start from the index page
      cy.visit('http://localhost:3000/')
   
      // F2.2: el titular del hero es el unico <h1> del home
      cy.get('h1').contains('Encuentra tu curso')
    })
  })