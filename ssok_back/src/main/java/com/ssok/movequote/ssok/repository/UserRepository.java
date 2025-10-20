package com.ssok.movequote.ssok.repository;


import com.ssok.movequote.ssok.domain.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User,String> {
  // 사용자 ID(이메일)fh User 객체 조회 매서드
  //  이 메서드는 회원가입 시 중복 확인 및 로그인 시 인증에 필수적으로 사용됩니다.
  Optional<User> findByEmail(String email);
}
