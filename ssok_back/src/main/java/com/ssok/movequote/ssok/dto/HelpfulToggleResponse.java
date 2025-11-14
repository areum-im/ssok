package com.ssok.movequote.ssok.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class HelpfulToggleResponse {
    private int helpfulCount;
    private boolean isHelpfulClicked;
}
