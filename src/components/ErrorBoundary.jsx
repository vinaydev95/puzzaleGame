import React from 'react';

/**
 * ErrorBoundary
 * Catches uncaught render errors and displays a branded recovery screen
 * instead of crashing the entire app to a blank white page.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Arrow Flow crashed:', error, errorInfo);
  }

  handleRecover = () => {
    this.setState({ hasError: false, error: null });
  };

  handleHardReset = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-screen">
          <div className="error-boundary-card">
            <div className="error-boundary-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3 20 12h-5v9H9v-9H4L12 3Z" />
              </svg>
            </div>
            <h1>Something went wrong</h1>
            <p>
              Arrow Flow hit an unexpected error. Your progress is saved —
              try recovering or reloading the app.
            </p>
            {process.env.NODE_ENV !== 'production' && this.state.error && (
              <pre className="error-boundary-details">
                {this.state.error.toString()}
              </pre>
            )}
            <div className="error-boundary-actions">
              <button className="btn-primary" onClick={this.handleRecover}>
                Try to recover
              </button>
              <button className="btn-secondary" onClick={this.handleHardReset}>
                Reload app
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
