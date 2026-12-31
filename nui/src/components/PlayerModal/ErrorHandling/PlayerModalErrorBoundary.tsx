import React from "react";
import { PlayerModalHasError } from "./PlayerModalHasError";

interface PlayerErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class PlayerModalErrorBoundary extends React.Component<
  any,
  PlayerErrorBoundaryState
> {
  public state = {
    hasError: false,
    errorMessage: "Unknown Error Occurred",
  };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
      return <PlayerModalHasError msg={this.state.errorMessage} />;
    }

    return this.props.children;
  }
}
