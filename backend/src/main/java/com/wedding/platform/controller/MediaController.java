package com.wedding.platform.controller;

import com.wedding.platform.entity.AudioGuestbook;
import com.wedding.platform.entity.MediaUpload;
import com.wedding.platform.service.FileStorageService;
import com.wedding.platform.service.WeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/weddings/{weddingId}")
public class MediaController {

    private final WeddingService weddingService;
    private final FileStorageService fileStorageService;

    public MediaController(WeddingService weddingService, FileStorageService fileStorageService) {
        this.weddingService = weddingService;
        this.fileStorageService = fileStorageService;
    }

    // ==================== Audio Guestbook ====================

    @PostMapping("/audio")
    public ResponseEntity<AudioGuestbook> uploadAudio(
            @PathVariable Long weddingId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "guestName", required = false) String guestName,
            @RequestParam(value = "guestId", required = false) Long guestId,
            @RequestParam(value = "duration", required = false, defaultValue = "0") Integer duration) throws IOException {

        String fileUrl = fileStorageService.storeFile(file, "audio/" + weddingId);

        AudioGuestbook audio = new AudioGuestbook();
        audio.setWeddingId(weddingId);
        audio.setGuestId(guestId);
        audio.setGuestName(guestName);
        audio.setFileUrl(fileUrl);
        audio.setDurationSeconds(duration);

        return ResponseEntity.ok(weddingService.saveAudioGuestbook(audio));
    }

    @GetMapping("/audio")
    public ResponseEntity<List<AudioGuestbook>> getAudioGuestbook(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getAudioGuestbook(weddingId));
    }

    // ==================== Media Uploads ====================

    @PostMapping("/media")
    public ResponseEntity<MediaUpload> uploadMedia(
            @PathVariable Long weddingId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "guestName", required = false) String guestName,
            @RequestParam(value = "guestId", required = false) Long guestId,
            @RequestParam(value = "caption", required = false) String caption) throws IOException {

        String fileUrl = fileStorageService.storeFile(file, "media/" + weddingId);

        MediaUpload media = new MediaUpload();
        media.setWeddingId(weddingId);
        media.setGuestId(guestId);
        media.setGuestName(guestName);
        media.setFileUrl(fileUrl);
        media.setFileType(file.getContentType());
        media.setFileSize(file.getSize());
        media.setCaption(caption);

        return ResponseEntity.ok(weddingService.saveMediaUpload(media));
    }

    @GetMapping("/media")
    public ResponseEntity<List<MediaUpload>> getMedia(@PathVariable Long weddingId) {
        return ResponseEntity.ok(weddingService.getMediaUploads(weddingId));
    }
}
