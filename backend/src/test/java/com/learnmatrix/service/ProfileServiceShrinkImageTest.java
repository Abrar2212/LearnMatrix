package com.learnmatrix.service;

import org.junit.jupiter.api.Test;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.*;

class ProfileServiceShrinkImageTest {

    @Test
    void shrinksBigPngToSmallJpegKeepingAspectRatio() throws Exception {
        BufferedImage noise = new BufferedImage(1000, 500, BufferedImage.TYPE_INT_ARGB);
        Random random = new Random(1);
        for (int x = 0; x < 1000; x++) for (int y = 0; y < 500; y++) noise.setRGB(x, y, random.nextInt() | 0xFF000000);
        ByteArrayOutputStream png = new ByteArrayOutputStream();
        ImageIO.write(noise, "png", png);
        String original = "data:image/png;base64," + Base64.getEncoder().encodeToString(png.toByteArray());

        String shrunk = ProfileService.shrinkImage(original, 256);

        assertTrue(shrunk.startsWith("data:image/jpeg;base64,"));
        assertTrue(shrunk.length() < original.length() / 10);
        BufferedImage out = ImageIO.read(new ByteArrayInputStream(Base64.getDecoder().decode(shrunk.substring(shrunk.indexOf(',') + 1))));
        assertEquals(256, out.getWidth());
        assertEquals(128, out.getHeight());
        assertNotEquals(0xFFFFFF, out.getRGB(128, 64) & 0xFFFFFF, "image was drawn, not left blank");
    }

    @Test
    void leavesUnreadableOrNonDataUrlsAlone() {
        assertNull(ProfileService.shrinkImage(null, 256));
        assertEquals("https://example.com/a.png", ProfileService.shrinkImage("https://example.com/a.png", 256));
        assertEquals("data:image/webp;base64,AAAA", ProfileService.shrinkImage("data:image/webp;base64,AAAA", 256));
    }
}
