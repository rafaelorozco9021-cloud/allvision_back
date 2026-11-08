import { classifyCategory } from './category-classifier';

describe('classifyCategory (ISO 25010 functional suitability)', () => {
  it('clasifica política por palabras clave', () => {
    expect(classifyCategory({ title: 'Presidente anuncia reforma al congreso', summary: 'elecciones', url: 'https://x.com/politica/a' })).toBe('politica');
  });

  it('clasifica deportes por URL y feed', () => {
    expect(classifyCategory({ title: 'Junior gana liga betplay', url: 'https://x.com/deportes/partido', feedCategories: [' deportes'] })).toBe('deportes');
  });

  it('retorna generales si no hay señal', () => {
    expect(classifyCategory({ title: 'Algo interesante', summary: 'sin contexto', url: 'https://x.com/random' })).toBe('generales');
  });
});
