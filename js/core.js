/* Реєстр ігор. Кожен файл у js/games/ викликає SG.register({...}). */
window.SG = {
  games: [],
  register: function (game) {
    this.games.push(game);
  },
  find: function (id) {
    return this.games.find(function (g) { return g.id === id; }) || null;
  }
};
