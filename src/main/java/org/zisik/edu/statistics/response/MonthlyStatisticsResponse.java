package org.zisik.edu.statistics.response;

import lombok.Builder;
import lombok.Getter;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Getter
@Builder
public class MonthlyStatisticsResponse {

    private int year;
    private List<MonthData> months;
    private int totalBooksYear;

    @Getter
    @Builder
    public static class MonthData {
        private int month;
        private int booksCompleted;
        private int pagesRead;
        private int readingTime; // in minutes
    }

    public static MonthlyStatisticsResponse from(int year, Map<Integer, Long> monthlyData) {
        List<MonthData> months = new ArrayList<>();

        for (int i = 1; i <= 12; i++) {
            Long count = monthlyData.getOrDefault(i, 0L);
            months.add(MonthData.builder()
                    .month(i)
                    .booksCompleted(count.intValue())
                    .pagesRead(0) // TODO: 추후 구현
                    .readingTime(0) // TODO: 추후 구현
                    .build());
        }

        int total = months.stream().mapToInt(MonthData::getBooksCompleted).sum();

        return MonthlyStatisticsResponse.builder()
                .year(year)
                .months(months)
                .totalBooksYear(total)
                .build();
    }
}
