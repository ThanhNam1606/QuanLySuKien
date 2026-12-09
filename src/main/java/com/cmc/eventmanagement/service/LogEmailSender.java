package com.cmc.eventmanagement.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/** Môi trường phát triển: chỉ ghi log thay vì gửi mail thật. Mặc định đang dùng bean này. */
@Component
@Profile("!smtp")
@Slf4j
public class LogEmailSender implements EmailSender {
    public void send(String to, String subject, String body) {
        send(to, subject, body, null);
    }

    @Override
    public void send(String to, String subject, String body, byte[] attachment) {
        log.info("[EMAIL giả lập] tới={} | tiêu đề={} | nội dung={} | tệp đính kèm={}",
                to, subject, body, attachment == null ? 0 : attachment.length);
    }
}
