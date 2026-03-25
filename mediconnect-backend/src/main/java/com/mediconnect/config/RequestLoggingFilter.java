package com.mediconnect.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Component
@Slf4j
public class RequestLoggingFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        if (request.getRequestURI().contains("/api/v1/doctor/availability") || 
            request.getRequestURI().contains("/api/v1/patient/appointments/book")) {
            
            ContentCachingRequestWrapper wrappedRequest = new ContentCachingRequestWrapper(request);
            try {
                filterChain.doFilter(wrappedRequest, response);
            } catch (Exception e) {
                log.error("FILTER ERROR - URI: {} - Error: {}", request.getRequestURI(), e.getMessage());
                throw e;
            } finally {
                byte[] content = wrappedRequest.getContentAsByteArray();
                if (content.length > 0) {
                    String body = new String(content, StandardCharsets.UTF_8);
                    log.info("DIAGNOSTIC - URI: {} - Body: {}", request.getRequestURI(), body);
                }
            }
        } else {
            filterChain.doFilter(request, response);
        }
    }
}
