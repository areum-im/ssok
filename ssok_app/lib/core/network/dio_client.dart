import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api_constants.dart';

/// Dio HTTP 클라이언트 설정
///
/// JWT 토큰 자동 포함, 에러 핸들링, 로깅 등을 제공합니다.
class DioClient {
  late final Dio _dio;

  DioClient() {
    _dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.baseUrl + ApiConstants.apiVersion,
        connectTimeout: ApiConstants.connectTimeout,
        receiveTimeout: ApiConstants.receiveTimeout,
        headers: {
          ApiConstants.contentTypeHeader: ApiConstants.jsonContentType,
          ApiConstants.acceptHeader: ApiConstants.jsonContentType,
        },
      ),
    );

    // 인터셉터 추가
    _dio.interceptors.add(_createAuthInterceptor());
    _dio.interceptors.add(_createLoggingInterceptor());
  }

  /// Dio 인스턴스 반환
  Dio get dio => _dio;

  /// JWT 토큰 자동 포함 인터셉터
  ///
  /// SharedPreferences에서 토큰을 읽어서 모든 요청에 자동으로 추가합니다.
  Interceptor _createAuthInterceptor() {
    return InterceptorsWrapper(
      onRequest: (options, handler) async {
        // SharedPreferences에서 토큰 가져오기
        final prefs = await SharedPreferences.getInstance();
        final token = prefs.getString('jwtToken');

        // 토큰이 있으면 헤더에 추가
        if (token != null && token.isNotEmpty) {
          options.headers[ApiConstants.authorizationHeader] = 'Bearer $token';
        }

        return handler.next(options);
      },
      onError: (error, handler) async {
        // 401 Unauthorized 에러 처리
        if (error.response?.statusCode == 401) {
          // 토큰 만료 또는 인증 실패
          // [TODO] 로그아웃 처리 또는 토큰 갱신 로직 추가
          final prefs = await SharedPreferences.getInstance();
          await prefs.remove('jwtToken');
        }

        return handler.next(error);
      },
    );
  }

  /// 로깅 인터셉터
  ///
  /// 개발 중 API 요청/응답을 콘솔에 출력합니다.
  Interceptor _createLoggingInterceptor() {
    return InterceptorsWrapper(
      onRequest: (options, handler) {
        debugPrint('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        debugPrint('📤 REQUEST [${options.method}] ${options.uri}');
        debugPrint('Headers: ${options.headers}');
        if (options.data != null) {
          debugPrint('Body: ${options.data}');
        }
        debugPrint('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        return handler.next(options);
      },
      onResponse: (response, handler) {
        debugPrint('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        debugPrint(
          '📥 RESPONSE [${response.statusCode}] ${response.requestOptions.uri}',
        );
        debugPrint('Data: ${response.data}');
        debugPrint('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        return handler.next(response);
      },
      onError: (error, handler) {
        debugPrint('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        debugPrint(
          '❌ ERROR [${error.response?.statusCode}] ${error.requestOptions.uri}',
        );
        debugPrint('Message: ${error.message}');
        if (error.response?.data != null) {
          debugPrint('Error Data: ${error.response?.data}');
        }
        debugPrint('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        return handler.next(error);
      },
    );
  }

  /// API 에러를 사용자 친화적인 메시지로 변환
  ///
  /// [백엔드 연동] [TODO] 백엔드의 에러 응답 형식에 맞춰 수정 필요
  static String getErrorMessage(DioException error) {
    switch (error.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return '서버 연결 시간이 초과되었습니다. 네트워크 연결을 확인해주세요.';

      case DioExceptionType.badResponse:
        final statusCode = error.response?.statusCode;
        switch (statusCode) {
          case 400:
            return '잘못된 요청입니다.';
          case 401:
            return '인증이 필요합니다. 다시 로그인해주세요.';
          case 403:
            return '접근 권한이 없습니다.';
          case 404:
            return '요청한 정보를 찾을 수 없습니다.';
          case 500:
            return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
          default:
            return '알 수 없는 오류가 발생했습니다. (${statusCode ?? 'Unknown'})';
        }

      case DioExceptionType.cancel:
        return '요청이 취소되었습니다.';

      case DioExceptionType.connectionError:
        return '서버에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.';

      default:
        return '네트워크 오류가 발생했습니다.';
    }
  }
}
