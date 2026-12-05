package com.hamel.notes.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration 
public class securityConfig {

    @Bean 
    public SecurityFilterChain securityFilterChain(HttpSecurity http){
        return http
        .formLogin(form -> form
            .loginPage("/login.html")
            .loginProcessingUrl("/login")
        )
        .authorizeHttpRequests(auth -> auth 
            .requestMatchers("/login.html", "/css/**", "/js/**", "/api/csrf", "/register.html", "/h2-console/**", "/api/auth/register", "/error")
            .permitAll()
            .anyRequest().authenticated()
        )
        .csrf(csrf -> csrf
        .ignoringRequestMatchers("/h2-console/**")
        )
        .headers(headers -> headers
        .frameOptions(frame -> frame.sameOrigin())
        )
        .build();
    }

    @Bean 
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }
    
}
