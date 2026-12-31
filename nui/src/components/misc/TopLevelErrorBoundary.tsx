import React, { Component, ReactNode } from "react";
import { Button, Modal } from "@heroui/react";
import { fetchNui } from "../../utils/fetchNui";
import { Dialog } from "../ui";

interface ErrorCompState {
  error: Error | null;
}

export class TopLevelErrorBoundary extends Component<{ children: ReactNode }, ErrorCompState> {
  state: ErrorCompState = { error: null };

  componentDidUpdate() {
    if (this.state.error) fetchNui("focusInputs", true);
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  handleReloadClick() {
    fetchNui("focusInputs", false);
    window.location.reload();
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Dialog isOpen className="sm:max-w-lg">
        <Modal.Header><Modal.Heading>Fatal Error Encountered</Modal.Heading></Modal.Header>
        <Modal.Body className="space-y-3 text-sm">
          <p>
            The txAdmin menu has encountered an error it was unable to recover from, the NUI frame will need to be
            reloaded. The error message is shown below for developer reference.
          </p>
          <code className="block text-danger">{this.state.error.message}</code>
        </Modal.Body>
        <Modal.Footer><Button onPress={this.handleReloadClick}>Reload Menu</Button></Modal.Footer>
      </Dialog>
    );
  }
}
