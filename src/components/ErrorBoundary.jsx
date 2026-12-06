import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Macro Prépa Lab — erreur de rendu :', error, info);
  }

  handleReset = () => {
    this.setState({ error: null });
    if (this.props.onReset) this.props.onReset();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto my-10 max-w-2xl rounded-xl border border-rose-800/60 bg-rose-950/30 p-6">
          <h2 className="text-lg font-bold text-rose-300">Une erreur d'affichage est survenue</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
            L'application a intercepté l'erreur au lieu de s'interrompre. Vous pouvez réinitialiser l'ensemble
            des modèles et chocs, ou recharger la page (Ctrl + Shift + R pour forcer le rafraîchissement du cache).
          </p>
          <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-slate-950/70 p-3 text-[11.5px] text-rose-200">
            {String(this.state.error && this.state.error.message)}
          </pre>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 rounded-lg border border-rose-700/60 bg-rose-600/20 px-4 py-2 text-sm font-semibold text-rose-200 hover:brightness-125"
          >
            Réinitialiser l'application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
