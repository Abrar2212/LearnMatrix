package com.learnmatrix.security;

import com.learnmatrix.entity.Role;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.RoleRepository;
import com.learnmatrix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JwtTokenProvider jwtTokenProvider;

    @Value("${app.oauth2.authorized-redirect-uri}")
    private String redirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        Map<String, Object> attributes = oAuth2User.getAttributes();
        String email = (String) attributes.get("email");
        String name = (String) attributes.get("name");

        // Find or create user
        User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(email);
                    newUser.setFullName(name);
                    newUser.setUsername(email.split("@")[0]);
                    newUser.setPasswordHash(""); // OAuth users don't need password

                    // Assign STUDENT role
                    Role studentRole = roleRepository.findByRoleName("STUDENT")
                            .orElseGet(() -> {
                                Role role = new Role();
                                role.setRoleName("STUDENT");
                                return roleRepository.save(role);
                            });

                    Set<Role> roles = new HashSet<>();
                    roles.add(studentRole);
                    newUser.setRoles(roles);

                    return userRepository.save(newUser);
                });

        // Generate JWT token
        String token = jwtTokenProvider.generateToken(user.getUsername());

        String targetUrl = UriComponentsBuilder
                .fromUriString(redirectUri != null ? redirectUri : "http://localhost:3000/oauth2/redirect")
                .queryParam("token", token)
                .queryParam("userId", user.getUserId())
                .queryParam("email", user.getEmail())
                .queryParam("username", user.getUsername())
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
