package com.cybercafe.dto;

import lombok.Data;

@Data
public class BillRequest {
    private Long bookingId;
    private Integer noOfPrints = 0;
    private Integer noOfScans = 0;
    private Double extraPay = 0.0;
}
