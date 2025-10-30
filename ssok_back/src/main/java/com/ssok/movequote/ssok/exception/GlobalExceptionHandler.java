package com.ssok.movequote.ssok.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException; // 🚨 추가: 403 처리를 위함
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.springframework.web.server.ResponseStatusException; // 🚨 추가: 404 처리를 위함

import java.util.HashMap;
import java.util.Map;
import java.util.NoSuchElementException; // 🚨 추가: Optional.orElseThrow에서 발생 가능

@Slf4j
//@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

  public record ErrorResponse(HttpStatus status, String message, String details) {}

// ----------------------------------------------------------------------------------
// 1. HTTP 403 Forbidden (인가 실패)
// ----------------------------------------------------------------------------------

  /**
   * Spring Security의 인가(Authorization) 실패 예외를 처리합니다.
   * (예: 타인의 레이아웃 조회/삭제 시도)
   */
  @ExceptionHandler(AccessDeniedException.class) // 🚨 AccessDeniedException 추가
  public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
    log.warn("Access Denied 발생: {}", ex.getMessage());

    ErrorResponse response = new ErrorResponse(
        HttpStatus.FORBIDDEN,
        "접근이 금지되었습니다.",
        ex.getMessage() // "해당 레이아웃에 접근할 권한이 없습니다."
    );
    return new ResponseEntity<>(response, HttpStatus.FORBIDDEN); // 🚨 403 FORBIDDEN 반환
  }

// ----------------------------------------------------------------------------------
// 2. HTTP 404 Not Found (리소스 없음)
// ----------------------------------------------------------------------------------

  /**
   * ID로 조회했으나 리소스를 찾지 못했을 때 발생하는 예외 (Optional.orElseThrow)
   */
  @ExceptionHandler(NoSuchElementException.class)
public ResponseEntity<ErrorResponse> handleNoSuchElementException(NoSuchElementException ex) {
  log.warn("404 Not Found 발생: {}", ex.getMessage());

  ErrorResponse response = new ErrorResponse(
      HttpStatus.NOT_FOUND,
      "요청한 리소스를 찾을 수 없습니다.", // 일반적인 메시지
      ex.getMessage() // 구체적인 오류 메시지 (로그용)
  );

  return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
}
  /**
   * 리소스를 찾을 수 없는 예외를 처리합니다.
   * (예: 존재하지 않는 레이아웃 ID로 조회 시도)
   */
  @ExceptionHandler({NoSuchElementException.class, ResponseStatusException.class}) // 🚨 NoSuchElementException 추가 (Optional.orElseThrow 사용 시)
  public ResponseEntity<ErrorResponse> handleNotFound(RuntimeException ex) {
    // ResponseStatusException은 @ResponseStatus(HttpStatus.NOT_FOUND) 어노테이션을
    // 사용하거나, Spring WebFlux에서 주로 사용되지만, 명시적으로 처리합니다.

    // LayoutService에서 ResourceNotFoundException을 던졌다면, 그 예외도 여기에 추가해야 합니다.
    // 현재는 NoSuchElementException이 가장 흔한 404 유발 예외입니다.

    log.warn("Resource Not Found 발생: {}", ex.getMessage());

    ErrorResponse response = new ErrorResponse(
        HttpStatus.NOT_FOUND,
        "요청하신 리소스를 찾을 수 없습니다.",
        ex.getMessage()
    );
    return new ResponseEntity<>(response, HttpStatus.NOT_FOUND); // 🚨 404 NOT FOUND 반환
  }

// ----------------------------------------------------------------------------------
// 3. HTTP 400 Bad Request (비즈니스 로직 및 기타 클라이언트 오류)
// ----------------------------------------------------------------------------------

  /**
   * 비즈니스 로직 상의 유효성 검증 실패 (예: 이메일 중복, 잘못된 입력값) 시 발생하는 예외 처리
   */
  @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class}) // 🚨 RuntimeException 제외
  public ResponseEntity<ErrorResponse> handleBadRequest(RuntimeException ex) {
    log.warn("Bad Request 발생: {}", ex.getMessage());

    // 예외 메시지를 그대로 클라이언트에게 반환
    ErrorResponse response = new ErrorResponse(
        HttpStatus.BAD_REQUEST,
        "요청이 잘못되었습니다.",
        ex.getMessage()
    );
    return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
  }

  // =======================================================
  // 4. HTTP 400 Bad Request (Validation 실패) - 기존 로직 유지
  // =======================================================

  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException ex,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {

    Map<String, String> errors = new HashMap<>();

    // ... (기존 로직 유지)
    ex.getBindingResult().getAllErrors().forEach(error -> {
      String fieldName = ((FieldError) error).getField();
      String errorMessage = error.getDefaultMessage();
      errors.put(fieldName, errorMessage);
    });

    log.warn("Validation Error 발생: {}", errors);

    ErrorResponse response = new ErrorResponse(
        HttpStatus.BAD_REQUEST,
        "요청 데이터 유효성 검사 실패",
        errors.toString()
    );

    return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
  }


  // =======================================================
  // 5. HTTP 500 Internal Server Error (서버 오류) - 기존 로직 유지
  // =======================================================

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ErrorResponse> handleAllUncaughtException(Exception ex) {
    log.error("예측하지 못한 서버 에러 발생: {}", ex.getMessage(), ex);

    ErrorResponse response = new ErrorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "서버에 예측하지 못한 오류가 발생했습니다.",
        "잠시 후 다시 시도해 주세요."
    );

    return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}