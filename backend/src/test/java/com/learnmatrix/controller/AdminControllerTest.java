package com.learnmatrix.controller;

import com.learnmatrix.entity.Role;
import com.learnmatrix.entity.User;
import com.learnmatrix.repository.UserRepository;
import com.learnmatrix.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminControllerTest {

    private final JwtTokenProvider jwt = mock(JwtTokenProvider.class);
    private final UserRepository users = mock(UserRepository.class);
    private final AdminController controller = new AdminController(null, null, null, jwt, users);

    private int statusFor(String header) {
        return assertThrows(ResponseStatusException.class, () -> controller.requireAdmin(header)).getStatusCode().value();
    }

    private void givenUser(String token, String username, int roleId) {
        when(jwt.validateToken(token)).thenReturn(true);
        when(jwt.getUsernameFromToken(token)).thenReturn(username);
        User user = new User();
        user.setRoles(Set.of(new Role(roleId, "R" + roleId, null)));
        when(users.findByUsername(username)).thenReturn(Optional.of(user));
    }

    @Test
    void rejectsMissingOrInvalidToken() {
        assertEquals(401, statusFor(null));
        assertEquals(401, statusFor("Basic abc"));
        when(jwt.validateToken("bad")).thenReturn(false);
        assertEquals(401, statusFor("Bearer bad"));
    }

    @Test
    void rejectsLoggedInNonAdmin() {
        givenUser("student", "alice", 1);
        assertEquals(403, statusFor("Bearer student"));
    }

    @Test
    void letsAdminThrough() {
        givenUser("admin", "root", 3);
        assertDoesNotThrow(() -> controller.requireAdmin("Bearer admin"));
    }
}
