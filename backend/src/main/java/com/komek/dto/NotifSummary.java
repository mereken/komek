package com.komek.dto;

/**
 * Numbers for the tab bar and for the "Активные / История" switches.
 * orders/tasks = how many orders/tasks need attention (news or a rating to give);
 * the same numbers split by where they are: in the active list or in the history.
 */
public record NotifSummary(long orders, long tasks, long profile, long unread,
                           long ordersActive, long ordersHistory, long tasksActive, long tasksHistory) {}
