package com.ssok.movequote.ssok.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.HashMap;
import java.util.Map;

//전역 예외 처리기 (Global Exception Handler)
//모든 Controller에서 발생하는 예외를 한 곳에서 처리하고, 표준화된 응답을 제공합니다.

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

  // 표준화된 에러 응답 구조를 위한 이너 클래스
  public record ErrorResponse(HttpStatus status, String message, String details) {}

  // =======================================================
  // 1. HTTP 400 Bad Request (비즈니스 로직 예외)
  // =======================================================

  /**
   * 비즈니스 로직 상의 유효성 검증 실패 (예: ID 없음, 중복, 권한 없음) 시 발생하는 예외 처리
   * 저희 코드에서 사용한 IllegalArgumentException 및 RuntimeException을 처리합니다.
   */
  @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class, RuntimeException.class})
  public ResponseEntity<ErrorResponse> handleBadRequest(RuntimeException ex) {
    log.warn("Bad Request 발생: {}", ex.getMessage());

    // 권한 관련 에러 메시지는 403 Forbidden으로 명확히 구분할 수 있지만,
    // MVP 단계에서는 400 Bad Request로 통일하여 클라이언트 오류로 처리합니다.

    // 예외 메시지를 그대로 클라이언트에게 반환
    ErrorResponse response = new ErrorResponse(
        HttpStatus.BAD_REQUEST,
        "요청이 잘못되었습니다.",
        ex.getMessage()
    );
    return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
  }

  // =======================================================
  // 2. HTTP 400 Bad Request (Validation 실패)
  // =======================================================

  /**
   * @Valid 어노테이션을 사용한 DTO 검증 실패 시 발생하는 예외 처리
   * (예: @NotBlank 필드를 빈 문자열로 보냈을 때)
   */
  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException ex,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {

    Map<String, String> errors = new HashMap<>();

    // 모든 필드 에러를 순회하며 필드명과 에러 메시지를 Map에 저장
    ex.getBindingResult().getAllErrors().forEach(error -> {
      String fieldName = ((FieldError) error).getField();
      String errorMessage = error.getDefaultMessage();
      errors.put(fieldName, errorMessage);
    });

    log.warn("Validation Error 발생: {}", errors);

    // Validation 에러는 상세 필드 에러를 포함하여 반환
    ErrorResponse response = new ErrorResponse(
        HttpStatus.BAD_REQUEST,
        "요청 데이터 유효성 검사 실패",
        errors.toString() // 에러 필드 Map을 문자열로 변환하여 details에 포함
    );

    return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
  }


  // =======================================================
  // 3. HTTP 500 Internal Server Error (서버 오류)
  // =======================================================

  /**
   * 예측하지 못한 모든 서버 내부 오류를 처리합니다.
   */
  @ExceptionHandler(Exception.class)
  public ResponseEntity<ErrorResponse> handleAllUncaughtException(Exception ex) {
    log.error("예측하지 못한 서버 에러 발생: {}", ex.getMessage(), ex);

    ErrorResponse response = new ErrorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "서버에 예측하지 못한 오류가 발생했습니다.",
        "잠시 후 다시 시도해 주세요."
    );

    // 운영 환경에서는 민감한 에러 메시지를 클라이언트에게 노출하지 않도록 합니다.
    return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}