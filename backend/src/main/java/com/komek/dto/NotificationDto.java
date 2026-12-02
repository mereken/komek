package com.komek.dto;

import java.time.LocalDateTime;

/** section tells where the order is now: "active" or "history" (or "wallet" for money news). */
public record NotificationDto(Long id, String kind, String area, String section, Long taskId, String text,
                              LocalDateTime createdAt, boolean read) {}
