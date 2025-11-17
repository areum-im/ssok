'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // 다음 렌더링에서 에러 UI가 보이도록 상태를 업데이트합니다.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 에러 정보를 콘솔에 기록합니다.
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      // 에러가 발생했을 때 보여줄 UI
      return (
        <div style={{ margin: '1rem', padding: '1rem', backgroundColor: '#fff0f0', color: '#ff0000', border: '1px solid #ff0000', borderRadius: '8px' }}>
          <h2>앗, 무언가 잘못되었어요.</h2>
          <p>이 부분에서 렌더링 오류가 발생했습니다.</p>
          <details style={{ marginTop: '1rem', whiteSpace: 'pre-wrap', background: '#f8f8f8', padding: '0.5rem' }}>
            <summary>에러 상세 정보 (클릭하여 확인)</summary>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
        </div>
      );
    }

    // 에러가 없으면 자식 컴포넌트를 그대로 렌더링합니다.
    return this.props.children;
  }
}

export default ErrorBoundary;