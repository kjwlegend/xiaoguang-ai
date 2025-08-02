# Diff Details

Date : 2025-03-07 09:31:23

Directory d:\\codes\\ChatGPT-Next-Web\\app

Total : 653 files,  62783 codes, 3275 comments, 8001 blanks, all 74059 lines

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [app/(applications)/tarot/components/Card.tsx](/app/(applications)/tarot/components/Card.tsx) | TypeScript JSX | -105 | -2 | -8 | -115 |
| [app/(applications)/tarot/components/Deck.tsx](/app/(applications)/tarot/components/Deck.tsx) | TypeScript JSX | -339 | -25 | -40 | -404 |
| [app/(applications)/tarot/components/GetDraws.tsx](/app/(applications)/tarot/components/GetDraws.tsx) | TypeScript JSX | -181 | -6 | -16 | -203 |
| [app/(applications)/tarot/components/QuestionInput.tsx](/app/(applications)/tarot/components/QuestionInput.tsx) | TypeScript JSX | -216 | -12 | -36 | -264 |
| [app/(applications)/tarot/components/Spread.tsx](/app/(applications)/tarot/components/Spread.tsx) | TypeScript JSX | -282 | -8 | -32 | -322 |
| [app/(applications)/tarot/constants/tarotCards.ts](/app/(applications)/tarot/constants/tarotCards.ts) | TypeScript | -975 | -63 | -56 | -1,094 |
| [app/(applications)/tarot/constants/tarotSpreads.ts](/app/(applications)/tarot/constants/tarotSpreads.ts) | TypeScript | -818 | -2 | -12 | -832 |
| [app/(applications)/tarot/hooks/useFadeInAnimation.ts](/app/(applications)/tarot/hooks/useFadeInAnimation.ts) | TypeScript | -20 | 0 | -6 | -26 |
| [app/(applications)/tarot/libs/TarotCard.ts](/app/(applications)/tarot/libs/TarotCard.ts) | TypeScript | -20 | -21 | -3 | -44 |
| [app/(applications)/tarot/libs/TarotDeck.ts](/app/(applications)/tarot/libs/TarotDeck.ts) | TypeScript | -50 | -5 | -10 | -65 |
| [app/(applications)/tarot/libs/TarotPosition.ts](/app/(applications)/tarot/libs/TarotPosition.ts) | TypeScript | -22 | -2 | -3 | -27 |
| [app/(applications)/tarot/libs/TarotSpread.ts](/app/(applications)/tarot/libs/TarotSpread.ts) | TypeScript | -18 | -2 | -2 | -22 |
| [app/(applications)/tarot/libs/gameLogic.ts](/app/(applications)/tarot/libs/gameLogic.ts) | TypeScript | -105 | -6 | -13 | -124 |
| [app/(applications)/tarot/notes.md](/app/(applications)/tarot/notes.md) | Markdown | -22 | 0 | -13 | -35 |
| [app/(applications)/tarot/page.tsx](/app/(applications)/tarot/page.tsx) | TypeScript JSX | -65 | -3 | -9 | -77 |
| [app/(applications)/tarot/services/InterpretService.ts](/app/(applications)/tarot/services/InterpretService.ts) | TypeScript | -68 | -15 | -9 | -92 |
| [app/(applications)/tarot/services/QuestionTypeClassifier.ts](/app/(applications)/tarot/services/QuestionTypeClassifier.ts) | TypeScript | -30 | -2 | -6 | -38 |
| [app/(applications)/tarot/services/TarotSpreadSelector.ts](/app/(applications)/tarot/services/TarotSpreadSelector.ts) | TypeScript | -62 | -3 | -16 | -81 |
| [app/(applications)/tarot/store/tarot.ts](/app/(applications)/tarot/store/tarot.ts) | TypeScript | -167 | -19 | -8 | -194 |
| [app/(applications)/tarot/styles/Card.module.scss](/app/(applications)/tarot/styles/Card.module.scss) | SCSS | -60 | -9 | -10 | -79 |
| [app/(applications)/tarot/styles/Deck.module.scss](/app/(applications)/tarot/styles/Deck.module.scss) | SCSS | -87 | -4 | -14 | -105 |
| [app/(applications)/tarot/styles/QuestionInput.module.scss](/app/(applications)/tarot/styles/QuestionInput.module.scss) | SCSS | -128 | -5 | -20 | -153 |
| [app/(applications)/tarot/styles/Spread.module.scss](/app/(applications)/tarot/styles/Spread.module.scss) | SCSS | -101 | -9 | -17 | -127 |
| [app/(applications)/tarot/styles/common.module.scss](/app/(applications)/tarot/styles/common.module.scss) | SCSS | -70 | -3 | -11 | -84 |
| [app/(applications)/tarot/styles/layout.module.scss](/app/(applications)/tarot/styles/layout.module.scss) | SCSS | -100 | -8 | -11 | -119 |
| [app/(applications)/tarot/types/TarotCard.ts](/app/(applications)/tarot/types/TarotCard.ts) | TypeScript | -15 | -1 | -1 | -17 |
| [app/(applications)/tarot/types/TarotDeck.ts](/app/(applications)/tarot/types/TarotDeck.ts) | TypeScript | -6 | -1 | -2 | -9 |
| [app/(applications)/tarot/types/TarotPosition.ts](/app/(applications)/tarot/types/TarotPosition.ts) | TypeScript | -8 | -2 | -2 | -12 |
| [app/(applications)/tarot/types/TarotSpread.ts](/app/(applications)/tarot/types/TarotSpread.ts) | TypeScript | -7 | -1 | -2 | -10 |
| [app/(applications)/tarot/components/Card.tsx](/app/(applications)/tarot/components/Card.tsx) | TypeScript JSX | 105 | 2 | 8 | 115 |
| [app/(applications)/tarot/components/Deck.tsx](/app/(applications)/tarot/components/Deck.tsx) | TypeScript JSX | 339 | 25 | 40 | 404 |
| [app/(applications)/tarot/components/GetDraws.tsx](/app/(applications)/tarot/components/GetDraws.tsx) | TypeScript JSX | 181 | 6 | 16 | 203 |
| [app/(applications)/tarot/components/QuestionInput.tsx](/app/(applications)/tarot/components/QuestionInput.tsx) | TypeScript JSX | 216 | 12 | 36 | 264 |
| [app/(applications)/tarot/components/Spread.tsx](/app/(applications)/tarot/components/Spread.tsx) | TypeScript JSX | 282 | 8 | 32 | 322 |
| [app/(applications)/tarot/constants/tarotCards.ts](/app/(applications)/tarot/constants/tarotCards.ts) | TypeScript | 975 | 63 | 56 | 1,094 |
| [app/(applications)/tarot/constants/tarotSpreads.ts](/app/(applications)/tarot/constants/tarotSpreads.ts) | TypeScript | 818 | 2 | 12 | 832 |
| [app/(applications)/tarot/hooks/useFadeInAnimation.ts](/app/(applications)/tarot/hooks/useFadeInAnimation.ts) | TypeScript | 20 | 0 | 6 | 26 |
| [app/(applications)/tarot/libs/TarotCard.ts](/app/(applications)/tarot/libs/TarotCard.ts) | TypeScript | 20 | 21 | 3 | 44 |
| [app/(applications)/tarot/libs/TarotDeck.ts](/app/(applications)/tarot/libs/TarotDeck.ts) | TypeScript | 50 | 5 | 10 | 65 |
| [app/(applications)/tarot/libs/TarotPosition.ts](/app/(applications)/tarot/libs/TarotPosition.ts) | TypeScript | 22 | 2 | 3 | 27 |
| [app/(applications)/tarot/libs/TarotSpread.ts](/app/(applications)/tarot/libs/TarotSpread.ts) | TypeScript | 18 | 2 | 2 | 22 |
| [app/(applications)/tarot/libs/gameLogic.ts](/app/(applications)/tarot/libs/gameLogic.ts) | TypeScript | 105 | 6 | 13 | 124 |
| [app/(applications)/tarot/notes.md](/app/(applications)/tarot/notes.md) | Markdown | 22 | 0 | 13 | 35 |
| [app/(applications)/tarot/page.tsx](/app/(applications)/tarot/page.tsx) | TypeScript JSX | 65 | 3 | 9 | 77 |
| [app/(applications)/tarot/services/InterpretService.ts](/app/(applications)/tarot/services/InterpretService.ts) | TypeScript | 68 | 15 | 9 | 92 |
| [app/(applications)/tarot/services/QuestionTypeClassifier.ts](/app/(applications)/tarot/services/QuestionTypeClassifier.ts) | TypeScript | 30 | 2 | 6 | 38 |
| [app/(applications)/tarot/services/TarotSpreadSelector.ts](/app/(applications)/tarot/services/TarotSpreadSelector.ts) | TypeScript | 62 | 3 | 15 | 80 |
| [app/(applications)/tarot/store/tarot.ts](/app/(applications)/tarot/store/tarot.ts) | TypeScript | 167 | 19 | 8 | 194 |
| [app/(applications)/tarot/styles/Card.module.scss](/app/(applications)/tarot/styles/Card.module.scss) | SCSS | 60 | 9 | 10 | 79 |
| [app/(applications)/tarot/styles/Deck.module.scss](/app/(applications)/tarot/styles/Deck.module.scss) | SCSS | 87 | 4 | 14 | 105 |
| [app/(applications)/tarot/styles/QuestionInput.module.scss](/app/(applications)/tarot/styles/QuestionInput.module.scss) | SCSS | 128 | 5 | 20 | 153 |
| [app/(applications)/tarot/styles/Spread.module.scss](/app/(applications)/tarot/styles/Spread.module.scss) | SCSS | 101 | 9 | 17 | 127 |
| [app/(applications)/tarot/styles/common.module.scss](/app/(applications)/tarot/styles/common.module.scss) | SCSS | 70 | 3 | 11 | 84 |
| [app/(applications)/tarot/styles/layout.module.scss](/app/(applications)/tarot/styles/layout.module.scss) | SCSS | 100 | 8 | 11 | 119 |
| [app/(applications)/tarot/types/TarotCard.ts](/app/(applications)/tarot/types/TarotCard.ts) | TypeScript | 15 | 1 | 1 | 17 |
| [app/(applications)/tarot/types/TarotDeck.ts](/app/(applications)/tarot/types/TarotDeck.ts) | TypeScript | 6 | 1 | 2 | 9 |
| [app/(applications)/tarot/types/TarotPosition.ts](/app/(applications)/tarot/types/TarotPosition.ts) | TypeScript | 8 | 2 | 2 | 12 |
| [app/(applications)/tarot/types/TarotSpread.ts](/app/(applications)/tarot/types/TarotSpread.ts) | TypeScript | 7 | 1 | 2 | 10 |
| [app/(chat-pages)/chats/chat.module.scss](/app/(chat-pages)/chats/chat.module.scss) | SCSS | 483 | 3 | 90 | 576 |
| [app/(chat-pages)/chats/chat/chat-header/LLModelSwitch.tsx](/app/(chat-pages)/chats/chat/chat-header/LLModelSwitch.tsx) | TypeScript JSX | 103 | 0 | 11 | 114 |
| [app/(chat-pages)/chats/chat/chat-header/WindowHeader.tsx](/app/(chat-pages)/chats/chat/chat-header/WindowHeader.tsx) | TypeScript JSX | 307 | 8 | 41 | 356 |
| [app/(chat-pages)/chats/chat/chatbody/ChatIntro.tsx](/app/(chat-pages)/chats/chat/chatbody/ChatIntro.tsx) | TypeScript JSX | 132 | 17 | 17 | 166 |
| [app/(chat-pages)/chats/chat/chatbody/Chatbody.tsx](/app/(chat-pages)/chats/chat/chatbody/Chatbody.tsx) | TypeScript JSX | 44 | 1 | 7 | 52 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageActions.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageActions.tsx) | TypeScript JSX | 175 | 0 | 11 | 186 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageAvatar.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageAvatar.tsx) | TypeScript JSX | 22 | 0 | 4 | 26 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageContent.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageContent.tsx) | TypeScript JSX | 35 | 0 | 5 | 40 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageFileContent.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageFileContent.tsx) | TypeScript JSX | 53 | 0 | 8 | 61 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageImageContent.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageImageContent.tsx) | TypeScript JSX | 39 | 0 | 6 | 45 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageReasoningContent.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageReasoningContent.tsx) | TypeScript JSX | 54 | 0 | 7 | 61 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageToolContent.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/MessageToolContent.tsx) | TypeScript JSX | 126 | 0 | 9 | 135 |
| [app/(chat-pages)/chats/chat/chatbody/MessageItem/index.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageItem/index.tsx) | TypeScript JSX | 141 | 3 | 17 | 161 |
| [app/(chat-pages)/chats/chat/chatbody/MessageList.tsx](/app/(chat-pages)/chats/chat/chatbody/MessageList.tsx) | TypeScript JSX | 79 | 6 | 12 | 97 |
| [app/(chat-pages)/chats/chat/chats.module.scss](/app/(chat-pages)/chats/chat/chats.module.scss) | SCSS | 816 | 10 | 138 | 964 |
| [app/(chat-pages)/chats/chat/hooks/useChatContext.tsx](/app/(chat-pages)/chats/chat/hooks/useChatContext.tsx) | TypeScript JSX | 179 | 5 | 23 | 207 |
| [app/(chat-pages)/chats/chat/hooks/useChatDimensions.ts](/app/(chat-pages)/chats/chat/hooks/useChatDimensions.ts) | TypeScript | 12 | 0 | 4 | 16 |
| [app/(chat-pages)/chats/chat/hooks/useChatHook.ts](/app/(chat-pages)/chats/chat/hooks/useChatHook.ts) | TypeScript | 176 | 5 | 20 | 201 |
| [app/(chat-pages)/chats/chat/hooks/useChatPagination.ts](/app/(chat-pages)/chats/chat/hooks/useChatPagination.ts) | TypeScript | 50 | 3 | 6 | 59 |
| [app/(chat-pages)/chats/chat/hooks/useChatScroll.ts](/app/(chat-pages)/chats/chat/hooks/useChatScroll.ts) | TypeScript | 25 | 0 | 4 | 29 |
| [app/(chat-pages)/chats/chat/hooks/useChatWorkflow.ts](/app/(chat-pages)/chats/chat/hooks/useChatWorkflow.ts) | TypeScript | 23 | 3 | 6 | 32 |
| [app/(chat-pages)/chats/chat/hooks/useDoSubmit.ts](/app/(chat-pages)/chats/chat/hooks/useDoSubmit.ts) | TypeScript | 94 | 1 | 11 | 106 |
| [app/(chat-pages)/chats/chat/hooks/useMessageActions.ts](/app/(chat-pages)/chats/chat/hooks/useMessageActions.ts) | TypeScript | 148 | 13 | 26 | 187 |
| [app/(chat-pages)/chats/chat/hooks/useMessageLoader.ts](/app/(chat-pages)/chats/chat/hooks/useMessageLoader.ts) | TypeScript | 36 | 0 | 7 | 43 |
| [app/(chat-pages)/chats/chat/inputpanel/Inputpanel.tsx](/app/(chat-pages)/chats/chat/inputpanel/Inputpanel.tsx) | TypeScript JSX | 357 | 27 | 46 | 430 |
| [app/(chat-pages)/chats/chat/inputpanel/components/AttachFiles.tsx](/app/(chat-pages)/chats/chat/inputpanel/components/AttachFiles.tsx) | TypeScript JSX | 100 | 0 | 7 | 107 |
| [app/(chat-pages)/chats/chat/inputpanel/components/AttachImages.tsx](/app/(chat-pages)/chats/chat/inputpanel/components/AttachImages.tsx) | TypeScript JSX | 49 | 0 | 5 | 54 |
| [app/(chat-pages)/chats/chat/inputpanel/components/InputArea.tsx](/app/(chat-pages)/chats/chat/inputpanel/components/InputArea.tsx) | TypeScript JSX | 0 | 0 | 1 | 1 |
| [app/(chat-pages)/chats/chat/inputpanel/components/chatactions.tsx](/app/(chat-pages)/chats/chat/inputpanel/components/chatactions.tsx) | TypeScript JSX | 495 | 10 | 63 | 568 |
| [app/(chat-pages)/chats/chat/inputpanel/prompts-module/prompthints.tsx](/app/(chat-pages)/chats/chat/inputpanel/prompts-module/prompthints.tsx) | TypeScript JSX | 40 | 0 | 6 | 46 |
| [app/(chat-pages)/chats/chat/inputpanel/prompts-module/useKeyboardNavigation.ts](/app/(chat-pages)/chats/chat/inputpanel/prompts-module/useKeyboardNavigation.ts) | TypeScript | 44 | 0 | 8 | 52 |
| [app/(chat-pages)/chats/chat/inputpanel/prompts-module/usePromptSearch.ts](/app/(chat-pages)/chats/chat/inputpanel/prompts-module/usePromptSearch.ts) | TypeScript | 21 | 0 | 4 | 25 |
| [app/(chat-pages)/chats/chat/inputpanel/utils/chatMessage.ts](/app/(chat-pages)/chats/chat/inputpanel/utils/chatMessage.ts) | TypeScript | 74 | 15 | 13 | 102 |
| [app/(chat-pages)/chats/chat/inputpanel/utils/fileUploader.ts](/app/(chat-pages)/chats/chat/inputpanel/utils/fileUploader.ts) | TypeScript | 135 | 2 | 20 | 157 |
| [app/(chat-pages)/chats/chat/main.tsx](/app/(chat-pages)/chats/chat/main.tsx) | TypeScript JSX | 118 | 1 | 22 | 141 |
| [app/(chat-pages)/chats/chat/modals/SessionConfigModal.tsx](/app/(chat-pages)/chats/chat/modals/SessionConfigModal.tsx) | TypeScript JSX | 118 | 4 | 16 | 138 |
| [app/(chat-pages)/chats/components/emoji.tsx](/app/(chat-pages)/chats/components/emoji.tsx) | TypeScript JSX | 31 | 0 | 4 | 35 |
| [app/(chat-pages)/chats/components/input-range.module.scss](/app/(chat-pages)/chats/components/input-range.module.scss) | SCSS | 12 | 0 | 2 | 14 |
| [app/(chat-pages)/chats/components/input-range.tsx](/app/(chat-pages)/chats/components/input-range.tsx) | TypeScript JSX | 35 | 0 | 3 | 38 |
| [app/(chat-pages)/chats/components/mask-modal.tsx](/app/(chat-pages)/chats/components/mask-modal.tsx) | TypeScript JSX | 513 | 14 | 54 | 581 |
| [app/(chat-pages)/chats/components/mask.module.scss](/app/(chat-pages)/chats/components/mask.module.scss) | SCSS | 91 | 0 | 18 | 109 |
| [app/(chat-pages)/chats/components/model-config.tsx](/app/(chat-pages)/chats/components/model-config.tsx) | TypeScript JSX | 210 | 2 | 11 | 223 |
| [app/(chat-pages)/chats/home.module.scss](/app/(chat-pages)/chats/home.module.scss) | SCSS | 70 | 1 | 14 | 85 |
| [app/(chat-pages)/chats/masklist/MaskListPage.tsx](/app/(chat-pages)/chats/masklist/MaskListPage.tsx) | TypeScript JSX | 74 | 0 | 5 | 79 |
| [app/(chat-pages)/chats/masklist/components/FilterOptions.tsx](/app/(chat-pages)/chats/masklist/components/FilterOptions.tsx) | TypeScript JSX | 26 | 0 | 5 | 31 |
| [app/(chat-pages)/chats/masklist/components/MaskItem.tsx](/app/(chat-pages)/chats/masklist/components/MaskItem.tsx) | TypeScript JSX | 52 | 0 | 5 | 57 |
| [app/(chat-pages)/chats/masklist/components/MaskList.tsx](/app/(chat-pages)/chats/masklist/components/MaskList.tsx) | TypeScript JSX | 60 | 0 | 9 | 69 |
| [app/(chat-pages)/chats/masklist/components/SegmentedControl.tsx](/app/(chat-pages)/chats/masklist/components/SegmentedControl.tsx) | TypeScript JSX | 25 | 0 | 5 | 30 |
| [app/(chat-pages)/chats/masklist/hooks/useMaskList.ts](/app/(chat-pages)/chats/masklist/hooks/useMaskList.ts) | TypeScript | 76 | 0 | 11 | 87 |
| [app/(chat-pages)/chats/masklist/index.tsx](/app/(chat-pages)/chats/masklist/index.tsx) | TypeScript JSX | 2 | 0 | 2 | 4 |
| [app/(chat-pages)/chats/masklist/mask.module.scss](/app/(chat-pages)/chats/masklist/mask.module.scss) | SCSS | 167 | 7 | 25 | 199 |
| [app/(chat-pages)/chats/masklist/styles/MaskList.module.scss](/app/(chat-pages)/chats/masklist/styles/MaskList.module.scss) | SCSS | 167 | 8 | 25 | 200 |
| [app/(chat-pages)/chats/masklist/types/index.ts](/app/(chat-pages)/chats/masklist/types/index.ts) | TypeScript | 5 | 1 | 3 | 9 |
| [app/(chat-pages)/chats/masklist/utils/maskHelpers.ts](/app/(chat-pages)/chats/masklist/utils/maskHelpers.ts) | TypeScript | 6 | 1 | 3 | 10 |
| [app/(chat-pages)/chats/new-chat/NewChat.tsx](/app/(chat-pages)/chats/new-chat/NewChat.tsx) | TypeScript JSX | 158 | 2 | 16 | 176 |
| [app/(chat-pages)/chats/new-chat/components/FeatureMaskItem.tsx](/app/(chat-pages)/chats/new-chat/components/FeatureMaskItem.tsx) | TypeScript JSX | 31 | 0 | 4 | 35 |
| [app/(chat-pages)/chats/new-chat/components/MaskIntro.tsx](/app/(chat-pages)/chats/new-chat/components/MaskIntro.tsx) | TypeScript JSX | 35 | 0 | 4 | 39 |
| [app/(chat-pages)/chats/new-chat/components/OtherMaskItem.tsx](/app/(chat-pages)/chats/new-chat/components/OtherMaskItem.tsx) | TypeScript JSX | 21 | 0 | 4 | 25 |
| [app/(chat-pages)/chats/new-chat/components/SearchBar.tsx](/app/(chat-pages)/chats/new-chat/components/SearchBar.tsx) | TypeScript JSX | 28 | 0 | 5 | 33 |
| [app/(chat-pages)/chats/new-chat/hooks/useNewChat.ts](/app/(chat-pages)/chats/new-chat/hooks/useNewChat.ts) | TypeScript | 39 | 1 | 7 | 47 |
| [app/(chat-pages)/chats/new-chat/index.ts](/app/(chat-pages)/chats/new-chat/index.ts) | TypeScript | 1 | 0 | 1 | 2 |
| [app/(chat-pages)/chats/new-chat/new-chat.module.scss](/app/(chat-pages)/chats/new-chat/new-chat.module.scss) | SCSS | 134 | 1 | 19 | 154 |
| [app/(chat-pages)/chats/new-chat/styles/NewChat.module.scss](/app/(chat-pages)/chats/new-chat/styles/NewChat.module.scss) | SCSS | 258 | 16 | 53 | 327 |
| [app/(chat-pages)/chats/new-chat/utils/maskHelpers.ts](/app/(chat-pages)/chats/new-chat/utils/maskHelpers.ts) | TypeScript | 6 | 0 | 2 | 8 |
| [app/(chat-pages)/chats/page.tsx](/app/(chat-pages)/chats/page.tsx) | TypeScript JSX | 209 | 2 | 37 | 248 |
| [app/(chat-pages)/chats/paintings/main.tsx](/app/(chat-pages)/chats/paintings/main.tsx) | TypeScript JSX | 0 | 528 | 40 | 568 |
| [app/(chat-pages)/chats/paintings/paitings.module.scss](/app/(chat-pages)/chats/paintings/paitings.module.scss) | SCSS | 82 | 11 | 19 | 112 |
| [app/(chat-pages)/chats/settings/plugin-config.tsx](/app/(chat-pages)/chats/settings/plugin-config.tsx) | TypeScript JSX | 54 | 0 | 3 | 57 |
| [app/(chat-pages)/chats/settings/plugin.module.scss](/app/(chat-pages)/chats/settings/plugin.module.scss) | SCSS | 93 | 0 | 18 | 111 |
| [app/(chat-pages)/chats/settings/plugin.tsx](/app/(chat-pages)/chats/settings/plugin.tsx) | TypeScript JSX | 161 | 183 | 31 | 375 |
| [app/(chat-pages)/chats/settings/settings.module.scss](/app/(chat-pages)/chats/settings/settings.module.scss) | SCSS | 59 | 1 | 13 | 73 |
| [app/(chat-pages)/chats/settings/settings.tsx](/app/(chat-pages)/chats/settings/settings.tsx) | TypeScript JSX | 477 | 5 | 37 | 519 |
| [app/(chat-pages)/chats/sidebar/chatItem.tsx](/app/(chat-pages)/chats/sidebar/chatItem.tsx) | TypeScript JSX | 134 | 6 | 19 | 159 |
| [app/(chat-pages)/chats/sidebar/chatList.tsx](/app/(chat-pages)/chats/sidebar/chatList.tsx) | TypeScript JSX | 66 | 2 | 10 | 78 |
| [app/(chat-pages)/chats/sidebar/sidebar.module.scss](/app/(chat-pages)/chats/sidebar/sidebar.module.scss) | SCSS | 283 | 9 | 32 | 324 |
| [app/(chat-pages)/chats/sidebar/sidebar.tsx](/app/(chat-pages)/chats/sidebar/sidebar.tsx) | TypeScript JSX | 243 | 9 | 31 | 283 |
| [app/(chat-pages)/chats/utils/chatUtils.ts](/app/(chat-pages)/chats/utils/chatUtils.ts) | TypeScript | 50 | 9 | 6 | 65 |
| [app/(chat-pages)/multi-agents/components/AgentConfig/AIConfig.module.scss](/app/(chat-pages)/multi-agents/components/AgentConfig/AIConfig.module.scss) | SCSS | 55 | 1 | 9 | 65 |
| [app/(chat-pages)/multi-agents/components/AgentConfig/AIConfigCard.tsx](/app/(chat-pages)/multi-agents/components/AgentConfig/AIConfigCard.tsx) | TypeScript JSX | 229 | 13 | 21 | 263 |
| [app/(chat-pages)/multi-agents/components/AgentConfig/AIConfigPanel.tsx](/app/(chat-pages)/multi-agents/components/AgentConfig/AIConfigPanel.tsx) | TypeScript JSX | 204 | 5 | 29 | 238 |
| [app/(chat-pages)/multi-agents/components/ChatWindow/ConversationWindow.tsx](/app/(chat-pages)/multi-agents/components/ChatWindow/ConversationWindow.tsx) | TypeScript JSX | 26 | 1 | 3 | 30 |
| [app/(chat-pages)/multi-agents/components/ChatWindow/chatLayout.tsx](/app/(chat-pages)/multi-agents/components/ChatWindow/chatLayout.tsx) | TypeScript JSX | 29 | 1 | 5 | 35 |
| [app/(chat-pages)/multi-agents/components/ChatWindow/components/Chatbody.tsx](/app/(chat-pages)/multi-agents/components/ChatWindow/components/Chatbody.tsx) | TypeScript JSX | 122 | 11 | 24 | 157 |
| [app/(chat-pages)/multi-agents/components/ChatWindow/components/MultiAgentWindowHeader.tsx](/app/(chat-pages)/multi-agents/components/ChatWindow/components/MultiAgentWindowHeader.tsx) | TypeScript JSX | 89 | 0 | 11 | 100 |
| [app/(chat-pages)/multi-agents/components/ChatWindow/components/messageItem.tsx](/app/(chat-pages)/multi-agents/components/ChatWindow/components/messageItem.tsx) | TypeScript JSX | 117 | 3 | 15 | 135 |
| [app/(chat-pages)/multi-agents/components/ChatWindow/components/messageList.tsx](/app/(chat-pages)/multi-agents/components/ChatWindow/components/messageList.tsx) | TypeScript JSX | 33 | 0 | 4 | 37 |
| [app/(chat-pages)/multi-agents/components/sidebar.tsx](/app/(chat-pages)/multi-agents/components/sidebar.tsx) | TypeScript JSX | 27 | 0 | 5 | 32 |
| [app/(chat-pages)/multi-agents/hooks/useConversationActions.ts](/app/(chat-pages)/multi-agents/hooks/useConversationActions.ts) | TypeScript | 150 | 0 | 27 | 177 |
| [app/(chat-pages)/multi-agents/hooks/useMultipleAgentsHook.ts](/app/(chat-pages)/multi-agents/hooks/useMultipleAgentsHook.ts) | TypeScript | 63 | 1 | 12 | 76 |
| [app/(chat-pages)/multi-agents/multi-agents.module.scss](/app/(chat-pages)/multi-agents/multi-agents.module.scss) | SCSS | 145 | 5 | 31 | 181 |
| [app/(chat-pages)/multi-agents/page.tsx](/app/(chat-pages)/multi-agents/page.tsx) | TypeScript JSX | 147 | 1 | 26 | 174 |
| [app/(chat-pages)/multi-agents/providers/MultiAgentProvider.tsx](/app/(chat-pages)/multi-agents/providers/MultiAgentProvider.tsx) | TypeScript JSX | 0 | 19 | 2 | 21 |
| [app/(chat-pages)/multi-agents/service/MultiAgentService.ts](/app/(chat-pages)/multi-agents/service/MultiAgentService.ts) | TypeScript | 121 | 9 | 19 | 149 |
| [app/(chat-pages)/multi-agents/types.ts](/app/(chat-pages)/multi-agents/types.ts) | TypeScript | 17 | 0 | 2 | 19 |
| [app/(chat-pages)/workflow-chats/chat-controller.tsx](/app/(chat-pages)/workflow-chats/chat-controller.tsx) | TypeScript JSX | 75 | 0 | 14 | 89 |
| [app/(chat-pages)/workflow-chats/components/AgentList.tsx](/app/(chat-pages)/workflow-chats/components/AgentList.tsx) | TypeScript JSX | 184 | 12 | 15 | 211 |
| [app/(chat-pages)/workflow-chats/components/PresetMarket.tsx](/app/(chat-pages)/workflow-chats/components/PresetMarket.tsx) | TypeScript JSX | 287 | 9 | 24 | 320 |
| [app/(chat-pages)/workflow-chats/components/modal/AgentListModal.tsx](/app/(chat-pages)/workflow-chats/components/modal/AgentListModal.tsx) | TypeScript JSX | 39 | 0 | 5 | 44 |
| [app/(chat-pages)/workflow-chats/components/modal/WorkflowEditModal.tsx](/app/(chat-pages)/workflow-chats/components/modal/WorkflowEditModal.tsx) | TypeScript JSX | 127 | 1 | 16 | 144 |
| [app/(chat-pages)/workflow-chats/components/workflow/ChatSessions.tsx](/app/(chat-pages)/workflow-chats/components/workflow/ChatSessions.tsx) | TypeScript JSX | 16 | 0 | 3 | 19 |
| [app/(chat-pages)/workflow-chats/components/workflow/MainScreen.tsx](/app/(chat-pages)/workflow-chats/components/workflow/MainScreen.tsx) | TypeScript JSX | 107 | 0 | 11 | 118 |
| [app/(chat-pages)/workflow-chats/components/workflow/SimpleWorkflow.tsx](/app/(chat-pages)/workflow-chats/components/workflow/SimpleWorkflow.tsx) | TypeScript JSX | 67 | 0 | 9 | 76 |
| [app/(chat-pages)/workflow-chats/components/workflow/WelcomeContainer.tsx](/app/(chat-pages)/workflow-chats/components/workflow/WelcomeContainer.tsx) | TypeScript JSX | 34 | 0 | 5 | 39 |
| [app/(chat-pages)/workflow-chats/components/workflow/WelcomeScreen.tsx](/app/(chat-pages)/workflow-chats/components/workflow/WelcomeScreen.tsx) | TypeScript JSX | 83 | 1 | 3 | 87 |
| [app/(chat-pages)/workflow-chats/constants.ts](/app/(chat-pages)/workflow-chats/constants.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [app/(chat-pages)/workflow-chats/hooks/useSimpleWorkflowHook.ts](/app/(chat-pages)/workflow-chats/hooks/useSimpleWorkflowHook.ts) | TypeScript | 35 | 5 | 7 | 47 |
| [app/(chat-pages)/workflow-chats/hooks/useWorkflow/useMultipleAgents.ts](/app/(chat-pages)/workflow-chats/hooks/useWorkflow/useMultipleAgents.ts) | TypeScript | 127 | 7 | 17 | 151 |
| [app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowActions.ts](/app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowActions.ts) | TypeScript | 117 | 7 | 13 | 137 |
| [app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowGroups.ts](/app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowGroups.ts) | TypeScript | 141 | 0 | 25 | 166 |
| [app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowInteractions.ts](/app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowInteractions.ts) | TypeScript | 76 | 6 | 9 | 91 |
| [app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowSessions.ts](/app/(chat-pages)/workflow-chats/hooks/useWorkflow/useWorkflowSessions.ts) | TypeScript | 145 | 1 | 20 | 166 |
| [app/(chat-pages)/workflow-chats/page.tsx](/app/(chat-pages)/workflow-chats/page.tsx) | TypeScript JSX | 25 | 0 | 5 | 30 |
| [app/(chat-pages)/workflow-chats/sidebar.tsx](/app/(chat-pages)/workflow-chats/sidebar.tsx) | TypeScript JSX | 68 | 4 | 21 | 93 |
| [app/(chat-pages)/workflow-chats/workflow-chats.module.scss](/app/(chat-pages)/workflow-chats/workflow-chats.module.scss) | SCSS | 461 | 13 | 67 | 541 |
| [app/(chat-pages)/workflow-chats/workflowContext.tsx](/app/(chat-pages)/workflow-chats/workflowContext.tsx) | TypeScript JSX | 73 | 1 | 13 | 87 |
| [app/(pages)/about/components/conversion-section.tsx](/app/(pages)/about/components/conversion-section.tsx) | TypeScript JSX | 213 | 5 | 14 | 232 |
| [app/(pages)/about/components/difference.tsx](/app/(pages)/about/components/difference.tsx) | TypeScript JSX | 220 | 2 | 14 | 236 |
| [app/(pages)/about/components/faq.tsx](/app/(pages)/about/components/faq.tsx) | TypeScript JSX | 107 | 1 | 6 | 114 |
| [app/(pages)/about/components/feature-section.tsx](/app/(pages)/about/components/feature-section.tsx) | TypeScript JSX | 200 | 6 | 14 | 220 |
| [app/(pages)/about/components/floating-buttons.tsx](/app/(pages)/about/components/floating-buttons.tsx) | TypeScript JSX | 67 | 2 | 10 | 79 |
| [app/(pages)/about/components/promotion-section.tsx](/app/(pages)/about/components/promotion-section.tsx) | TypeScript JSX | 251 | 4 | 15 | 270 |
| [app/(pages)/about/components/usage-stats.tsx](/app/(pages)/about/components/usage-stats.tsx) | TypeScript JSX | 61 | 0 | 5 | 66 |
| [app/(pages)/about/components/what-we-can-do-section.tsx](/app/(pages)/about/components/what-we-can-do-section.tsx) | TypeScript JSX | 412 | 2 | 17 | 431 |
| [app/(pages)/about/components/why-choose-us-section.tsx](/app/(pages)/about/components/why-choose-us-section.tsx) | TypeScript JSX | 196 | 3 | 11 | 210 |
| [app/(pages)/about/intro.module.scss](/app/(pages)/about/intro.module.scss) | SCSS | 21 | 0 | 3 | 24 |
| [app/(pages)/about/layout.tsx](/app/(pages)/about/layout.tsx) | TypeScript JSX | 16 | 0 | 3 | 19 |
| [app/(pages)/about/loading.tsx](/app/(pages)/about/loading.tsx) | TypeScript JSX | 15 | 0 | 2 | 17 |
| [app/(pages)/about/page.tsx](/app/(pages)/about/page.tsx) | TypeScript JSX | 39 | 1 | 4 | 44 |
| [app/(pages)/auth/PasswordResetModal.tsx](/app/(pages)/auth/PasswordResetModal.tsx) | TypeScript JSX | 222 | 3 | 14 | 239 |
| [app/(pages)/auth/auth.module.scss](/app/(pages)/auth/auth.module.scss) | SCSS | 33 | 0 | 7 | 40 |
| [app/(pages)/auth/code-login.tsx](/app/(pages)/auth/code-login.tsx) | TypeScript JSX | 68 | 0 | 7 | 75 |
| [app/(pages)/auth/disclaimer.tsx](/app/(pages)/auth/disclaimer.tsx) | TypeScript JSX | 198 | 0 | 2 | 200 |
| [app/(pages)/auth/loading.tsx](/app/(pages)/auth/loading.tsx) | TypeScript JSX | 12 | 0 | 3 | 15 |
| [app/(pages)/auth/login.tsx](/app/(pages)/auth/login.tsx) | TypeScript JSX | 112 | 13 | 20 | 145 |
| [app/(pages)/auth/page.tsx](/app/(pages)/auth/page.tsx) | TypeScript JSX | 74 | 9 | 14 | 97 |
| [app/(pages)/auth/register.tsx](/app/(pages)/auth/register.tsx) | TypeScript JSX | 249 | 6 | 29 | 284 |
| [app/(pages)/products/components/CardComponent.tsx](/app/(pages)/products/components/CardComponent.tsx) | TypeScript JSX | 46 | 0 | 7 | 53 |
| [app/(pages)/products/components/CardKeyRedeem.tsx](/app/(pages)/products/components/CardKeyRedeem.tsx) | TypeScript JSX | 88 | 0 | 6 | 94 |
| [app/(pages)/products/components/CheckoutModal.tsx](/app/(pages)/products/components/CheckoutModal.tsx) | TypeScript JSX | 220 | 6 | 15 | 241 |
| [app/(pages)/products/components/MembershipUpgrade.tsx](/app/(pages)/products/components/MembershipUpgrade.tsx) | TypeScript JSX | 169 | 0 | 9 | 178 |
| [app/(pages)/products/components/SingleItemPurchase.tsx](/app/(pages)/products/components/SingleItemPurchase.tsx) | TypeScript JSX | 141 | 0 | 10 | 151 |
| [app/(pages)/products/page.tsx](/app/(pages)/products/page.tsx) | TypeScript JSX | 141 | 4 | 15 | 160 |
| [app/(pages)/products/payment-modal-template.tsx](/app/(pages)/products/payment-modal-template.tsx) | TypeScript JSX | 144 | 4 | 8 | 156 |
| [app/(pages)/products/productUtils.ts](/app/(pages)/products/productUtils.ts) | TypeScript | 113 | 0 | 11 | 124 |
| [app/(pages)/products/products.module.scss](/app/(pages)/products/products.module.scss) | SCSS | 185 | 5 | 37 | 227 |
| [app/(pages)/products/template-page.tsx](/app/(pages)/products/template-page.tsx) | TypeScript JSX | 172 | 0 | 9 | 181 |
| [app/(pages)/profile/InvitationInfoTab.tsx](/app/(pages)/profile/InvitationInfoTab.tsx) | TypeScript JSX | 49 | 0 | 6 | 55 |
| [app/(pages)/profile/MembershipTab.tsx](/app/(pages)/profile/MembershipTab.tsx) | TypeScript JSX | 36 | 0 | 4 | 40 |
| [app/(pages)/profile/PersonalInfoTab.tsx](/app/(pages)/profile/PersonalInfoTab.tsx) | TypeScript JSX | 27 | 0 | 6 | 33 |
| [app/(pages)/profile/SecurityInfoTab.tsx](/app/(pages)/profile/SecurityInfoTab.tsx) | TypeScript JSX | 43 | 0 | 5 | 48 |
| [app/(pages)/profile/components/AccountInfo.tsx](/app/(pages)/profile/components/AccountInfo.tsx) | TypeScript JSX | 40 | 0 | 5 | 45 |
| [app/(pages)/profile/components/BasicInfoForm.tsx](/app/(pages)/profile/components/BasicInfoForm.tsx) | TypeScript JSX | 93 | 1 | 8 | 102 |
| [app/(pages)/profile/components/UsageInfo.tsx](/app/(pages)/profile/components/UsageInfo.tsx) | TypeScript JSX | 44 | 0 | 7 | 51 |
| [app/(pages)/profile/components/upload.tsx](/app/(pages)/profile/components/upload.tsx) | TypeScript JSX | 101 | 0 | 15 | 116 |
| [app/(pages)/profile/membershipUtils.ts](/app/(pages)/profile/membershipUtils.ts) | TypeScript | 52 | 1 | 6 | 59 |
| [app/(pages)/profile/page.tsx](/app/(pages)/profile/page.tsx) | TypeScript JSX | 84 | 12 | 13 | 109 |
| [app/(pages)/profile/profile.module.scss](/app/(pages)/profile/profile.module.scss) | SCSS | 69 | 0 | 13 | 82 |
| [app/(pages)/service/components/consult-form.tsx](/app/(pages)/service/components/consult-form.tsx) | TypeScript JSX | 352 | 5 | 26 | 383 |
| [app/(pages)/service/components/consult-section.tsx](/app/(pages)/service/components/consult-section.tsx) | TypeScript JSX | 135 | 1 | 11 | 147 |
| [app/(pages)/service/components/core-services.tsx](/app/(pages)/service/components/core-services.tsx) | TypeScript JSX | 184 | 7 | 15 | 206 |
| [app/(pages)/service/components/enterprise-case.tsx](/app/(pages)/service/components/enterprise-case.tsx) | TypeScript JSX | 257 | 4 | 13 | 274 |
| [app/(pages)/service/components/enterprise-hero.tsx](/app/(pages)/service/components/enterprise-hero.tsx) | TypeScript JSX | 140 | 2 | 12 | 154 |
| [app/(pages)/service/components/pain-points-section.tsx](/app/(pages)/service/components/pain-points-section.tsx) | TypeScript JSX | 102 | 4 | 9 | 115 |
| [app/(pages)/service/components/security-section.tsx](/app/(pages)/service/components/security-section.tsx) | TypeScript JSX | 100 | 1 | 8 | 109 |
| [app/(pages)/service/components/solution-section.tsx](/app/(pages)/service/components/solution-section.tsx) | TypeScript JSX | 124 | 1 | 9 | 134 |
| [app/(pages)/service/page.tsx](/app/(pages)/service/page.tsx) | TypeScript JSX | 24 | 2 | 2 | 28 |
| [app/(pages)/updates/FadeInEffect.tsx](/app/(pages)/updates/FadeInEffect.tsx) | TypeScript JSX | 26 | 0 | 7 | 33 |
| [app/(pages)/updates/contents.tsx](/app/(pages)/updates/contents.tsx) | TypeScript JSX | 1,237 | 0 | 6 | 1,243 |
| [app/(pages)/updates/page.tsx](/app/(pages)/updates/page.tsx) | TypeScript JSX | 129 | 7 | 13 | 149 |
| [app/(pages)/updates/updates.module.scss](/app/(pages)/updates/updates.module.scss) | SCSS | 96 | 0 | 13 | 109 |
| [app/api/auth.ts](/app/api/auth.ts) | TypeScript | 66 | 7 | 12 | 85 |
| [app/api/cache.ts](/app/api/cache.ts) | TypeScript | 49 | 4 | 13 | 66 |
| [app/api/config/route.ts](/app/api/config/route.ts) | TypeScript | 21 | 4 | 8 | 33 |
| [app/api/cors/\[...path\]/route.ts](/app/api/cors/%5B...path%5D/route.ts) | TypeScript | 33 | 1 | 10 | 44 |
| [app/api/embedding/route.ts](/app/api/embedding/route.ts) | TypeScript | 91 | 7 | 19 | 117 |
| [app/api/file/\[...path\]/route.ts](/app/api/file/%5B...path%5D/route.ts) | TypeScript | 25 | 0 | 5 | 30 |
| [app/api/file/aliyun/route.ts](/app/api/file/aliyun/route.ts) | TypeScript | 66 | 1 | 14 | 81 |
| [app/api/file/mjupload/route.ts](/app/api/file/mjupload/route.ts) | TypeScript | 42 | 7 | 9 | 58 |
| [app/api/file/upload/route.ts](/app/api/file/upload/route.ts) | TypeScript | 56 | 0 | 9 | 65 |
| [app/api/google/\[...path\]/route.ts](/app/api/google/%5B...path%5D/route.ts) | TypeScript | 93 | 4 | 20 | 117 |
| [app/api/langchain/agents/edgeAgent.ts](/app/api/langchain/agents/edgeAgent.ts) | TypeScript | 64 | 1 | 7 | 72 |
| [app/api/langchain/agents/nodeAgent.ts](/app/api/langchain/agents/nodeAgent.ts) | TypeScript | 78 | 0 | 5 | 83 |
| [app/api/langchain/chains/index.ts](/app/api/langchain/chains/index.ts) | TypeScript | 14 | 0 | 7 | 21 |
| [app/api/langchain/config.ts](/app/api/langchain/config.ts) | TypeScript | 40 | 0 | 5 | 45 |
| [app/api/langchain/embeddings/index.ts](/app/api/langchain/embeddings/index.ts) | TypeScript | 13 | 0 | 2 | 15 |
| [app/api/langchain/models/index.ts](/app/api/langchain/models/index.ts) | TypeScript | 31 | 0 | 3 | 34 |
| [app/api/langchain/rag/search/route.ts](/app/api/langchain/rag/search/route.ts) | TypeScript | 80 | 6 | 10 | 96 |
| [app/api/langchain/rag/store/route.ts](/app/api/langchain/rag/store/route.ts) | TypeScript | 156 | 9 | 16 | 181 |
| [app/api/langchain/tool/agent/agentapi.ts](/app/api/langchain/tool/agent/agentapi.ts) | TypeScript | 456 | 28 | 46 | 530 |
| [app/api/langchain/tool/agent/nodejs/route.ts](/app/api/langchain/tool/agent/nodejs/route.ts) | TypeScript | 83 | 0 | 10 | 93 |
| [app/api/langchain/tools/arxiv.ts](/app/api/langchain/tools/arxiv.ts) | TypeScript | 72 | 0 | 7 | 79 |
| [app/api/langchain/tools/baidu\_search.ts](/app/api/langchain/tools/baidu_search.ts) | TypeScript | 64 | 8 | 9 | 81 |
| [app/api/langchain/tools/bili\_wbi\_tools.ts](/app/api/langchain/tools/bili_wbi_tools.ts) | TypeScript | 67 | 6 | 9 | 82 |
| [app/api/langchain/tools/bilibili\_music\_recognition.ts](/app/api/langchain/tools/bilibili_music_recognition.ts) | TypeScript | 121 | 5 | 20 | 146 |
| [app/api/langchain/tools/bilibili\_vid\_conclusion.ts](/app/api/langchain/tools/bilibili_vid_conclusion.ts) | TypeScript | 119 | 4 | 21 | 144 |
| [app/api/langchain/tools/bilibili\_vid\_info.ts](/app/api/langchain/tools/bilibili_vid_info.ts) | TypeScript | 129 | 11 | 17 | 157 |
| [app/api/langchain/tools/bilibili\_vid\_search.ts](/app/api/langchain/tools/bilibili_vid_search.ts) | TypeScript | 106 | 2 | 15 | 123 |
| [app/api/langchain/tools/dalle\_image\_generator.ts](/app/api/langchain/tools/dalle_image_generator.ts) | TypeScript | 125 | 2 | 10 | 137 |
| [app/api/langchain/tools/dalle\_image\_generator\_node.ts](/app/api/langchain/tools/dalle_image_generator_node.ts) | TypeScript | 17 | 0 | 4 | 21 |
| [app/api/langchain/tools/doc\_search.ts](/app/api/langchain/tools/doc_search.ts) | TypeScript | 41 | 4 | 8 | 53 |
| [app/api/langchain/tools/duckduckgo.ts](/app/api/langchain/tools/duckduckgo.ts) | TypeScript | 22 | 1 | 7 | 30 |
| [app/api/langchain/tools/duckduckgo\_search.ts](/app/api/langchain/tools/duckduckgo_search.ts) | TypeScript | 385 | 100 | 50 | 535 |
| [app/api/langchain/tools/google\_search.ts](/app/api/langchain/tools/google_search.ts) | TypeScript | 65 | 5 | 13 | 83 |
| [app/api/langchain/tools/http\_get.ts](/app/api/langchain/tools/http_get.ts) | TypeScript | 59 | 1 | 11 | 71 |
| [app/api/langchain/tools/index.ts](/app/api/langchain/tools/index.ts) | TypeScript | 23 | 0 | 2 | 25 |
| [app/api/langchain/tools/pdf\_browser.ts](/app/api/langchain/tools/pdf_browser.ts) | TypeScript | 119 | 3 | 24 | 146 |
| [app/api/langchain/tools/rag\_search.ts](/app/api/langchain/tools/rag_search.ts) | TypeScript | 60 | 1 | 12 | 73 |
| [app/api/langchain/tools/stable\_diffusion\_image\_generator copy.ts](/app/api/langchain/tools/stable_diffusion_image_generator%20copy.ts) | TypeScript | 53 | 1 | 6 | 60 |
| [app/api/langchain/tools/stable\_diffusion\_image\_generator.ts](/app/api/langchain/tools/stable_diffusion_image_generator.ts) | TypeScript | 48 | 1 | 5 | 54 |
| [app/api/langchain/tools/stable\_diffusion\_image\_generator\_node.ts](/app/api/langchain/tools/stable_diffusion_image_generator_node.ts) | TypeScript | 17 | 0 | 3 | 20 |
| [app/api/langchain/tools/web\_browser.ts](/app/api/langchain/tools/web_browser.ts) | TypeScript | 70 | 12 | 13 | 95 |
| [app/api/langchain/tools/wolframalpha.ts](/app/api/langchain/tools/wolframalpha.ts) | TypeScript | 29 | 0 | 5 | 34 |
| [app/api/langchain/utils/ua\_tools.ts](/app/api/langchain/utils/ua_tools.ts) | TypeScript | 15 | 4 | 2 | 21 |
| [app/api/llm/route.ts](/app/api/llm/route.ts) | TypeScript | 97 | 7 | 11 | 115 |
| [app/api/llm/stream/route.ts](/app/api/llm/stream/route.ts) | TypeScript | 41 | 5 | 6 | 52 |
| [app/api/tools/bocha-search/route.ts](/app/api/tools/bocha-search/route.ts) | TypeScript | 78 | 2 | 11 | 91 |
| [app/api/tools/bocha-web-search/route.ts](/app/api/tools/bocha-web-search/route.ts) | TypeScript | 75 | 0 | 10 | 85 |
| [app/api/tools/course-search/route.ts](/app/api/tools/course-search/route.ts) | TypeScript | 183 | 7 | 27 | 217 |
| [app/api/tools/github-search/route.ts](/app/api/tools/github-search/route.ts) | TypeScript | 141 | 4 | 18 | 163 |
| [app/api/tools/google-search/route.ts](/app/api/tools/google-search/route.ts) | TypeScript | 38 | 0 | 7 | 45 |
| [app/api/tools/stock-market/route.ts](/app/api/tools/stock-market/route.ts) | TypeScript | 89 | 2 | 13 | 104 |
| [app/api/utils/geocoding/route.ts](/app/api/utils/geocoding/route.ts) | TypeScript | 37 | 1 | 7 | 45 |
| [app/api/verification.ts](/app/api/verification.ts) | TypeScript | 78 | 11 | 16 | 105 |
| [app/azure.ts](/app/azure.ts) | TypeScript | 5 | 2 | 3 | 10 |
| [app/chains/base.ts](/app/chains/base.ts) | TypeScript | 179 | 1 | 37 | 217 |
| [app/chains/basic.ts](/app/chains/basic.ts) | TypeScript | 38 | 3 | 4 | 45 |
| [app/chains/multiagents.ts](/app/chains/multiagents.ts) | TypeScript | 93 | 0 | 20 | 113 |
| [app/chains/promptgen.ts](/app/chains/promptgen.ts) | TypeScript | 79 | 0 | 22 | 101 |
| [app/chains/summarize.ts](/app/chains/summarize.ts) | TypeScript | 131 | 0 | 36 | 167 |
| [app/client/api.ts](/app/client/api.ts) | TypeScript | 206 | 1 | 39 | 246 |
| [app/client/controller.ts](/app/client/controller.ts) | TypeScript | 38 | 10 | 10 | 58 |
| [app/client/platforms/anthropic.ts](/app/client/platforms/anthropic.ts) | TypeScript | 339 | 40 | 57 | 436 |
| [app/client/platforms/google.ts](/app/client/platforms/google.ts) | TypeScript | 258 | 21 | 29 | 308 |
| [app/client/platforms/openai.ts](/app/client/platforms/openai.ts) | TypeScript | 586 | 16 | 86 | 688 |
| [app/client/platforms/utils.ts](/app/client/platforms/utils.ts) | TypeScript | 70 | 1 | 8 | 79 |
| [app/components/avatar.tsx](/app/components/avatar.tsx) | TypeScript JSX | 27 | 0 | 6 | 33 |
| [app/components/button.module.scss](/app/components/button.module.scss) | SCSS | 79 | 0 | 17 | 96 |
| [app/components/button.tsx](/app/components/button.tsx) | TypeScript JSX | 47 | 0 | 5 | 52 |
| [app/components/emoji.tsx](/app/components/emoji.tsx) | TypeScript JSX | 26 | 5 | 5 | 36 |
| [app/components/error.tsx](/app/components/error.tsx) | TypeScript JSX | 58 | 3 | 7 | 68 |
| [app/components/footer.module.scss](/app/components/footer.module.scss) | SCSS | 18 | 0 | 3 | 21 |
| [app/components/footer.tsx](/app/components/footer.tsx) | TypeScript JSX | 26 | 0 | 9 | 35 |
| [app/components/header.module.scss](/app/components/header.module.scss) | SCSS | 124 | 7 | 16 | 147 |
| [app/components/header.tsx](/app/components/header.tsx) | TypeScript JSX | 147 | 4 | 10 | 161 |
| [app/components/iconButton.tsx](/app/components/iconButton.tsx) | TypeScript JSX | 29 | 0 | 4 | 33 |
| [app/components/input-range.module.scss](/app/components/input-range.module.scss) | SCSS | 12 | 0 | 2 | 14 |
| [app/components/input-range.tsx](/app/components/input-range.tsx) | TypeScript JSX | 35 | 0 | 3 | 38 |
| [app/components/logo.tsx](/app/components/logo.tsx) | TypeScript JSX | 24 | 0 | 4 | 28 |
| [app/components/logout.tsx](/app/components/logout.tsx) | TypeScript JSX | 34 | 2 | 7 | 43 |
| [app/components/markdown.tsx](/app/components/markdown.tsx) | TypeScript JSX | 518 | 10 | 36 | 564 |
| [app/components/mask.module.scss](/app/components/mask.module.scss) | SCSS | 91 | 0 | 18 | 109 |
| [app/components/menu-items.tsx](/app/components/menu-items.tsx) | TypeScript JSX | 145 | 0 | 5 | 150 |
| [app/components/message-selector.module.scss](/app/components/message-selector.module.scss) | SCSS | 61 | 0 | 16 | 77 |
| [app/components/message-selector.tsx](/app/components/message-selector.tsx) | TypeScript JSX | 197 | 3 | 21 | 221 |
| [app/components/mobile-nav.tsx](/app/components/mobile-nav.tsx) | TypeScript JSX | 69 | 0 | 4 | 73 |
| [app/components/multipletags.tsx](/app/components/multipletags.tsx) | TypeScript JSX | 39 | 0 | 7 | 46 |
| [app/components/seo-header.tsx](/app/components/seo-header.tsx) | TypeScript JSX | 23 | 1 | 5 | 29 |
| [app/components/tags.module.scss](/app/components/tags.module.scss) | SCSS | 6 | 0 | 2 | 8 |
| [app/components/theme-provider.tsx](/app/components/theme-provider.tsx) | TypeScript JSX | 39 | 0 | 9 | 48 |
| [app/components/themeSwitcher.tsx](/app/components/themeSwitcher.tsx) | TypeScript JSX | 70 | 2 | 12 | 84 |
| [app/components/ui-lib.module.scss](/app/components/ui-lib.module.scss) | SCSS | 267 | 0 | 45 | 312 |
| [app/components/ui-lib.tsx](/app/components/ui-lib.tsx) | TypeScript JSX | 443 | 2 | 44 | 489 |
| [app/components/userinfo.module.scss](/app/components/userinfo.module.scss) | SCSS | 77 | 1 | 16 | 94 |
| [app/components/userinfo.tsx](/app/components/userinfo.tsx) | TypeScript JSX | 280 | 33 | 24 | 337 |
| [app/components/welcome.module.scss](/app/components/welcome.module.scss) | SCSS | 131 | 1 | 21 | 153 |
| [app/components/welcome.tsx](/app/components/welcome.tsx) | TypeScript JSX | 127 | 1 | 15 | 143 |
| [app/config/build.ts](/app/config/build.ts) | TypeScript | 40 | 0 | 8 | 48 |
| [app/config/client.ts](/app/config/client.ts) | TypeScript | 22 | 3 | 5 | 30 |
| [app/config/server.ts](/app/config/server.ts) | TypeScript | 103 | 18 | 30 | 151 |
| [app/config/services.ts](/app/config/services.ts) | TypeScript | 131 | 4 | 7 | 142 |
| [app/constant.ts](/app/constant.ts) | TypeScript | 231 | 4 | 29 | 264 |
| [app/contexts/AppContext.tsx](/app/contexts/AppContext.tsx) | TypeScript JSX | 7 | 0 | 3 | 10 |
| [app/contexts/AuthContext.tsx](/app/contexts/AuthContext.tsx) | TypeScript JSX | 11 | 0 | 3 | 14 |
| [app/contexts/GlobalLoadingContext.tsx](/app/contexts/GlobalLoadingContext.tsx) | TypeScript JSX | 27 | 0 | 6 | 33 |
| [app/contexts/ThemeContext.tsx](/app/contexts/ThemeContext.tsx) | TypeScript JSX | 33 | 1 | 9 | 43 |
| [app/global.d.ts](/app/global.d.ts) | TypeScript | 28 | 0 | 3 | 31 |
| [app/hooks/command.ts](/app/hooks/command.ts) | TypeScript | 63 | 1 | 12 | 76 |
| [app/hooks/useAgentActions.tsx](/app/hooks/useAgentActions.tsx) | TypeScript JSX | 39 | 3 | 9 | 51 |
| [app/hooks/useAuth.tsx](/app/hooks/useAuth.tsx) | TypeScript JSX | 115 | 10 | 20 | 145 |
| [app/hooks/useExpireCheck.tsx](/app/hooks/useExpireCheck.tsx) | TypeScript JSX | 25 | 2 | 8 | 35 |
| [app/hooks/useGeneralChatHook.tsx](/app/hooks/useGeneralChatHook.tsx) | TypeScript JSX | 87 | 2 | 15 | 104 |
| [app/hooks/useHasHydrated.ts](/app/hooks/useHasHydrated.ts) | TypeScript | 8 | 0 | 3 | 11 |
| [app/hooks/useInfiniteScroll.tsx](/app/hooks/useInfiniteScroll.tsx) | TypeScript JSX | 34 | 0 | 9 | 43 |
| [app/hooks/useMasks.ts](/app/hooks/useMasks.ts) | TypeScript | 111 | 7 | 17 | 135 |
| [app/hooks/useMobileScreen.ts](/app/hooks/useMobileScreen.ts) | TypeScript | 29 | 0 | 11 | 40 |
| [app/hooks/useResizeObserver.ts](/app/hooks/useResizeObserver.ts) | TypeScript | 20 | 0 | 5 | 25 |
| [app/hooks/useTokenRefresh.ts](/app/hooks/useTokenRefresh.ts) | TypeScript | 34 | 1 | 6 | 41 |
| [app/icons/add.svg](/app/icons/add.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/auto.svg](/app/icons/auto.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/black-bot.svg](/app/icons/black-bot.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/bot.svg](/app/icons/bot.svg) | XML | 118 | 0 | 1 | 119 |
| [app/icons/bottom.svg](/app/icons/bottom.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/brain.svg](/app/icons/brain.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/break.svg](/app/icons/break.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/cancel.svg](/app/icons/cancel.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/chat-settings.svg](/app/icons/chat-settings.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/chat.svg](/app/icons/chat.svg) | XML | 27 | 0 | 0 | 27 |
| [app/icons/chatgpt.svg](/app/icons/chatgpt.svg) | XML | 16 | 0 | 0 | 16 |
| [app/icons/checkmark.svg](/app/icons/checkmark.svg) | XML | 3 | 0 | 0 | 3 |
| [app/icons/clear.svg](/app/icons/clear.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/close copy.svg](/app/icons/close%20copy.svg) | XML | 21 | 0 | 0 | 21 |
| [app/icons/close.svg](/app/icons/close.svg) | XML | 21 | 0 | 0 | 21 |
| [app/icons/cloud-fail.svg](/app/icons/cloud-fail.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/cloud-success.svg](/app/icons/cloud-success.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/config.svg](/app/icons/config.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/confirm.svg](/app/icons/confirm.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/connection.svg](/app/icons/connection.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/copy.svg](/app/icons/copy.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/dark.svg](/app/icons/dark.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/delete.svg](/app/icons/delete.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/down.svg](/app/icons/down.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/download.svg](/app/icons/download.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/drag.svg](/app/icons/drag.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/edit.svg](/app/icons/edit.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/export.svg](/app/icons/export.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/eye-off.svg](/app/icons/eye-off.svg) | XML | 4 | 0 | 0 | 4 |
| [app/icons/eye.svg](/app/icons/eye.svg) | XML | 4 | 0 | 0 | 4 |
| [app/icons/github.svg](/app/icons/github.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/image.svg](/app/icons/image.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/index.tsx](/app/icons/index.tsx) | TypeScript JSX | 41 | 2 | 6 | 49 |
| [app/icons/left.svg](/app/icons/left.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/light.svg](/app/icons/light.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/lightning.svg](/app/icons/lightning.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/loading-1.svg](/app/icons/loading-1.svg) | XML | 16 | 0 | 0 | 16 |
| [app/icons/loading.svg](/app/icons/loading.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/mask.svg](/app/icons/mask.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/max.svg](/app/icons/max.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/menu.svg](/app/icons/menu.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/min.svg](/app/icons/min.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/next-2.svg](/app/icons/next-2.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/next.svg](/app/icons/next.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/pause.svg](/app/icons/pause.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/pin.svg](/app/icons/pin.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/play.svg](/app/icons/play.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/plugin.svg](/app/icons/plugin.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/plugin\_disable.svg](/app/icons/plugin_disable.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/plugin\_enable.svg](/app/icons/plugin_enable.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/prompt.svg](/app/icons/prompt.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/record.svg](/app/icons/record.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/reload.svg](/app/icons/reload.svg) | XML | 24 | 0 | 0 | 24 |
| [app/icons/rename.svg](/app/icons/rename.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/return.svg](/app/icons/return.svg) | XML | 21 | 0 | 0 | 21 |
| [app/icons/robot.svg](/app/icons/robot.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/send-white.svg](/app/icons/send-white.svg) | XML | 21 | 0 | 0 | 21 |
| [app/icons/settings.svg](/app/icons/settings.svg) | XML | 21 | 0 | 0 | 21 |
| [app/icons/share.svg](/app/icons/share.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/three-dots.svg](/app/icons/three-dots.svg) | XML | 1 | 0 | 0 | 1 |
| [app/icons/upload copy.svg](/app/icons/upload%20copy.svg) | XML | 1 | 0 | 1 | 2 |
| [app/icons/upload.svg](/app/icons/upload.svg) | XML | 1 | 0 | 1 | 2 |
| [app/layout.tsx](/app/layout.tsx) | TypeScript JSX | 212 | 13 | 16 | 241 |
| [app/locales/ar.ts](/app/locales/ar.ts) | TypeScript | 283 | 0 | 7 | 290 |
| [app/locales/bn.ts](/app/locales/bn.ts) | TypeScript | 328 | 0 | 7 | 335 |
| [app/locales/cn.ts](/app/locales/cn.ts) | TypeScript | 493 | 0 | 19 | 512 |
| [app/locales/cs.ts](/app/locales/cs.ts) | TypeScript | 232 | 0 | 7 | 239 |
| [app/locales/de.ts](/app/locales/de.ts) | TypeScript | 235 | 0 | 6 | 241 |
| [app/locales/en.ts](/app/locales/en.ts) | TypeScript | 492 | 1 | 15 | 508 |
| [app/locales/es.ts](/app/locales/es.ts) | TypeScript | 234 | 0 | 7 | 241 |
| [app/locales/fr.ts](/app/locales/fr.ts) | TypeScript | 303 | 0 | 7 | 310 |
| [app/locales/id.ts](/app/locales/id.ts) | TypeScript | 374 | 0 | 9 | 383 |
| [app/locales/index.ts](/app/locales/index.ts) | TypeScript | 110 | 1 | 21 | 132 |
| [app/locales/it.ts](/app/locales/it.ts) | TypeScript | 234 | 0 | 7 | 241 |
| [app/locales/jp.ts](/app/locales/jp.ts) | TypeScript | 274 | 0 | 5 | 279 |
| [app/locales/ko.ts](/app/locales/ko.ts) | TypeScript | 230 | 0 | 8 | 238 |
| [app/locales/no.ts](/app/locales/no.ts) | TypeScript | 156 | 0 | 6 | 162 |
| [app/locales/ru.ts](/app/locales/ru.ts) | TypeScript | 238 | 0 | 7 | 245 |
| [app/locales/tr.ts](/app/locales/tr.ts) | TypeScript | 235 | 0 | 7 | 242 |
| [app/locales/tw.ts](/app/locales/tw.ts) | TypeScript | 222 | 0 | 6 | 228 |
| [app/locales/vi.ts](/app/locales/vi.ts) | TypeScript | 230 | 0 | 7 | 237 |
| [app/masks/cn.ts](/app/masks/cn.ts) | TypeScript | 2,363 | 0 | 20 | 2,383 |
| [app/masks/en.ts](/app/masks/en.ts) | TypeScript | 169 | 0 | 5 | 174 |
| [app/masks/featureMask\_cn.ts](/app/masks/featureMask_cn.ts) | TypeScript | 286 | 0 | 11 | 297 |
| [app/masks/index.ts](/app/masks/index.ts) | TypeScript | 67 | 0 | 8 | 75 |
| [app/masks/roleplay\_cn.ts](/app/masks/roleplay_cn.ts) | TypeScript | 432 | 1 | 5 | 438 |
| [app/masks/service.ts](/app/masks/service.ts) | TypeScript | 79 | 2 | 7 | 88 |
| [app/nova/components/agent-control/AgentControlPanel.tsx](/app/nova/components/agent-control/AgentControlPanel.tsx) | TypeScript JSX | 278 | 30 | 45 | 353 |
| [app/nova/components/agent-control/ModelSelector.tsx](/app/nova/components/agent-control/ModelSelector.tsx) | TypeScript JSX | 109 | 1 | 10 | 120 |
| [app/nova/components/agent-control/SystemStatus.tsx](/app/nova/components/agent-control/SystemStatus.tsx) | TypeScript JSX | 85 | 9 | 12 | 106 |
| [app/nova/components/agent-control/TaskDetailDrawer.tsx](/app/nova/components/agent-control/TaskDetailDrawer.tsx) | TypeScript JSX | 0 | 1 | 1 | 2 |
| [app/nova/components/agent-control/TaskQueue.tsx](/app/nova/components/agent-control/TaskQueue.tsx) | TypeScript JSX | 91 | 0 | 8 | 99 |
| [app/nova/components/agent-control/UserStats.tsx](/app/nova/components/agent-control/UserStats.tsx) | TypeScript JSX | 92 | 9 | 14 | 115 |
| [app/nova/components/output/FilePreview.tsx](/app/nova/components/output/FilePreview.tsx) | TypeScript JSX | 193 | 7 | 21 | 221 |
| [app/nova/components/output/FileTree.tsx](/app/nova/components/output/FileTree.tsx) | TypeScript JSX | 311 | 5 | 34 | 350 |
| [app/nova/components/output/OutputFilesPanel.tsx](/app/nova/components/output/OutputFilesPanel.tsx) | TypeScript JSX | 95 | 28 | 12 | 135 |
| [app/nova/components/welcome-dialog.tsx](/app/nova/components/welcome-dialog.tsx) | TypeScript JSX | 88 | 3 | 8 | 99 |
| [app/nova/components/workspace/ActionsView.tsx](/app/nova/components/workspace/ActionsView.tsx) | TypeScript JSX | 427 | 13 | 25 | 465 |
| [app/nova/components/workspace/MemoryView.tsx](/app/nova/components/workspace/MemoryView.tsx) | TypeScript JSX | 499 | 18 | 35 | 552 |
| [app/nova/components/workspace/ToolsView.tsx](/app/nova/components/workspace/ToolsView.tsx) | TypeScript JSX | 109 | 2 | 8 | 119 |
| [app/nova/components/workspace/planning/PlanningView.tsx](/app/nova/components/workspace/planning/PlanningView.tsx) | TypeScript JSX | 107 | 1 | 11 | 119 |
| [app/nova/components/workspace/planning/components/AnalysisStream.tsx](/app/nova/components/workspace/planning/components/AnalysisStream.tsx) | TypeScript JSX | 37 | 0 | 4 | 41 |
| [app/nova/components/workspace/planning/components/ErrorBoundary.tsx](/app/nova/components/workspace/planning/components/ErrorBoundary.tsx) | TypeScript JSX | 48 | 0 | 8 | 56 |
| [app/nova/components/workspace/planning/components/LoadingState.tsx](/app/nova/components/workspace/planning/components/LoadingState.tsx) | TypeScript JSX | 11 | 0 | 2 | 13 |
| [app/nova/components/workspace/planning/components/PlanningControls.tsx](/app/nova/components/workspace/planning/components/PlanningControls.tsx) | TypeScript JSX | 167 | 4 | 10 | 181 |
| [app/nova/components/workspace/planning/components/TaskGroupNode.tsx](/app/nova/components/workspace/planning/components/TaskGroupNode.tsx) | TypeScript JSX | 107 | 0 | 5 | 112 |
| [app/nova/components/workspace/planning/components/ThinkingIndicator.tsx](/app/nova/components/workspace/planning/components/ThinkingIndicator.tsx) | TypeScript JSX | 10 | 0 | 1 | 11 |
| [app/nova/components/workspace/planning/hooks/useEventHandling.ts](/app/nova/components/workspace/planning/hooks/useEventHandling.ts) | TypeScript | 86 | 4 | 12 | 102 |
| [app/nova/components/workspace/planning/hooks/usePlanningSession.ts](/app/nova/components/workspace/planning/hooks/usePlanningSession.ts) | TypeScript | 169 | 8 | 18 | 195 |
| [app/nova/components/workspace/planning/hooks/usePlanningState.ts](/app/nova/components/workspace/planning/hooks/usePlanningState.ts) | TypeScript | 244 | 11 | 42 | 297 |
| [app/nova/components/workspace/planning/hooks/useThoughtManagement.ts](/app/nova/components/workspace/planning/hooks/useThoughtManagement.ts) | TypeScript | 123 | 5 | 18 | 146 |
| [app/nova/components/workspace/planning/types.ts](/app/nova/components/workspace/planning/types.ts) | TypeScript | 12 | 0 | 2 | 14 |
| [app/nova/contexts/WorkspaceActionsHandler.tsx](/app/nova/contexts/WorkspaceActionsHandler.tsx) | TypeScript JSX | 5 | 0 | 2 | 7 |
| [app/nova/contexts/service-context.tsx](/app/nova/contexts/service-context.tsx) | TypeScript JSX | 50 | 2 | 12 | 64 |
| [app/nova/contexts/workspace.tsx](/app/nova/contexts/workspace.tsx) | TypeScript JSX | 85 | 2 | 11 | 98 |
| [app/nova/hooks/useWorkspaceActions.ts](/app/nova/hooks/useWorkspaceActions.ts) | TypeScript | 176 | 6 | 18 | 200 |
| [app/nova/layout.tsx](/app/nova/layout.tsx) | TypeScript JSX | 48 | 3 | 8 | 59 |
| [app/nova/page.tsx](/app/nova/page.tsx) | TypeScript JSX | 50 | 2 | 8 | 60 |
| [app/nova/readme.md](/app/nova/readme.md) | Markdown | 463 | 0 | 122 | 585 |
| [app/nova/services/base-service.ts](/app/nova/services/base-service.ts) | TypeScript | 18 | 1 | 6 | 25 |
| [app/nova/services/doc.md](/app/nova/services/doc.md) | Markdown | 16 | 0 | 1 | 17 |
| [app/nova/services/execution/cache.ts](/app/nova/services/execution/cache.ts) | TypeScript | 37 | 5 | 9 | 51 |
| [app/nova/services/execution/execution-agent.ts](/app/nova/services/execution/execution-agent.ts) | TypeScript | 273 | 13 | 39 | 325 |
| [app/nova/services/execution/execution-analyzer.ts](/app/nova/services/execution/execution-analyzer.ts) | TypeScript | 110 | 12 | 20 | 142 |
| [app/nova/services/execution/execution-context.ts](/app/nova/services/execution/execution-context.ts) | TypeScript | 274 | 11 | 47 | 332 |
| [app/nova/services/execution/execution-event-manager.ts](/app/nova/services/execution/execution-event-manager.ts) | TypeScript | 199 | 39 | 37 | 275 |
| [app/nova/services/execution/execution-executor.ts](/app/nova/services/execution/execution-executor.ts) | TypeScript | 370 | 33 | 54 | 457 |
| [app/nova/services/execution/execution-memory-manager.ts](/app/nova/services/execution/execution-memory-manager.ts) | TypeScript | 210 | 17 | 43 | 270 |
| [app/nova/services/execution/execution-output-manager.ts](/app/nova/services/execution/execution-output-manager.ts) | TypeScript | 248 | 19 | 49 | 316 |
| [app/nova/services/execution/parser.ts](/app/nova/services/execution/parser.ts) | TypeScript | 142 | 9 | 23 | 174 |
| [app/nova/services/execution/prompts.ts](/app/nova/services/execution/prompts.ts) | TypeScript | 232 | 0 | 42 | 274 |
| [app/nova/services/execution/tool-executor.ts](/app/nova/services/execution/tool-executor.ts) | TypeScript | 61 | 7 | 10 | 78 |
| [app/nova/services/execution/types.ts](/app/nova/services/execution/types.ts) | TypeScript | 112 | 13 | 16 | 141 |
| [app/nova/services/execution/types/events.ts](/app/nova/services/execution/types/events.ts) | TypeScript | 128 | 4 | 8 | 140 |
| [app/nova/services/execution/types/execution.ts](/app/nova/services/execution/types/execution.ts) | TypeScript | 57 | 1 | 4 | 62 |
| [app/nova/services/execution/types/results.ts](/app/nova/services/execution/types/results.ts) | TypeScript | 68 | 6 | 6 | 80 |
| [app/nova/services/flow.drawio](/app/nova/services/flow.drawio) | Draw.io | 172 | 0 | 0 | 172 |
| [app/nova/services/memory/index.ts](/app/nova/services/memory/index.ts) | TypeScript | 754 | 75 | 152 | 981 |
| [app/nova/services/memory/types.ts](/app/nova/services/memory/types.ts) | TypeScript | 92 | 5 | 14 | 111 |
| [app/nova/services/output/service.ts](/app/nova/services/output/service.ts) | TypeScript | 456 | 29 | 81 | 566 |
| [app/nova/services/output/types.ts](/app/nova/services/output/types.ts) | TypeScript | 99 | 5 | 16 | 120 |
| [app/nova/services/planning/constants.ts](/app/nova/services/planning/constants.ts) | TypeScript | 33 | 0 | 4 | 37 |
| [app/nova/services/planning/errors.ts](/app/nova/services/planning/errors.ts) | TypeScript | 46 | 0 | 5 | 51 |
| [app/nova/services/planning/planning-service.ts](/app/nova/services/planning/planning-service.ts) | TypeScript | 142 | 17 | 28 | 187 |
| [app/nova/services/planning/prompts.ts](/app/nova/services/planning/prompts.ts) | TypeScript | 99 | 0 | 24 | 123 |
| [app/nova/services/planning/services/event-handler.ts](/app/nova/services/planning/services/event-handler.ts) | TypeScript | 92 | 8 | 21 | 121 |
| [app/nova/services/planning/services/plan-generator.ts](/app/nova/services/planning/services/plan-generator.ts) | TypeScript | 222 | 23 | 48 | 293 |
| [app/nova/services/planning/services/state-manager.ts](/app/nova/services/planning/services/state-manager.ts) | TypeScript | 97 | 7 | 18 | 122 |
| [app/nova/services/planning/services/task-registrar.ts](/app/nova/services/planning/services/task-registrar.ts) | TypeScript | 151 | 20 | 33 | 204 |
| [app/nova/services/planning/types.ts](/app/nova/services/planning/types.ts) | TypeScript | 56 | 9 | 11 | 76 |
| [app/nova/services/planning/utils/id-generator.ts](/app/nova/services/planning/utils/id-generator.ts) | TypeScript | 60 | 1 | 15 | 76 |
| [app/nova/services/planning/utils/task-utils.ts](/app/nova/services/planning/utils/task-utils.ts) | TypeScript | 32 | 0 | 6 | 38 |
| [app/nova/services/planning/utils/validation.ts](/app/nova/services/planning/utils/validation.ts) | TypeScript | 41 | 6 | 5 | 52 |
| [app/nova/services/planning/validator.ts](/app/nova/services/planning/validator.ts) | TypeScript | 126 | 7 | 23 | 156 |
| [app/nova/services/service-manager.ts](/app/nova/services/service-manager.ts) | TypeScript | 245 | 34 | 54 | 333 |
| [app/nova/services/storage/indexed-db.ts](/app/nova/services/storage/indexed-db.ts) | TypeScript | 279 | 35 | 52 | 366 |
| [app/nova/services/storage/types.ts](/app/nova/services/storage/types.ts) | TypeScript | 76 | 7 | 13 | 96 |
| [app/nova/services/tasks/manager-types.ts](/app/nova/services/tasks/manager-types.ts) | TypeScript | 17 | 4 | 5 | 26 |
| [app/nova/services/tasks/manager.ts](/app/nova/services/tasks/manager.ts) | TypeScript | 155 | 6 | 32 | 193 |
| [app/nova/services/tasks/queue-types.ts](/app/nova/services/tasks/queue-types.ts) | TypeScript | 29 | 5 | 7 | 41 |
| [app/nova/services/tasks/queue.ts](/app/nova/services/tasks/queue.ts) | TypeScript | 262 | 13 | 45 | 320 |
| [app/nova/services/tasks/sequenceDiagram.drawio](/app/nova/services/tasks/sequenceDiagram.drawio) | Draw.io | 13 | 0 | 0 | 13 |
| [app/nova/services/tasks/types.ts](/app/nova/services/tasks/types.ts) | TypeScript | 94 | 11 | 10 | 115 |
| [app/nova/services/tools/implementations/bocha-search.ts](/app/nova/services/tools/implementations/bocha-search.ts) | TypeScript | 72 | 0 | 6 | 78 |
| [app/nova/services/tools/implementations/bocha-web-search.ts](/app/nova/services/tools/implementations/bocha-web-search.ts) | TypeScript | 94 | 0 | 6 | 100 |
| [app/nova/services/tools/implementations/file.ts](/app/nova/services/tools/implementations/file.ts) | TypeScript | 97 | 3 | 5 | 105 |
| [app/nova/services/tools/implementations/finance-tools.ts](/app/nova/services/tools/implementations/finance-tools.ts) | TypeScript | 98 | 2 | 10 | 110 |
| [app/nova/services/tools/implementations/weather.ts](/app/nova/services/tools/implementations/weather.ts) | TypeScript | 222 | 13 | 15 | 250 |
| [app/nova/services/tools/implementations/web-tools.ts](/app/nova/services/tools/implementations/web-tools.ts) | TypeScript | 334 | 15 | 31 | 380 |
| [app/nova/services/tools/index.ts](/app/nova/services/tools/index.ts) | TypeScript | 36 | 0 | 10 | 46 |
| [app/nova/services/tools/registry.ts](/app/nova/services/tools/registry.ts) | TypeScript | 105 | 7 | 20 | 132 |
| [app/nova/services/tools/types.ts](/app/nova/services/tools/types.ts) | TypeScript | 63 | 0 | 6 | 69 |
| [app/nova/services/tools/utils/api-key-manager.ts](/app/nova/services/tools/utils/api-key-manager.ts) | TypeScript | 43 | 3 | 9 | 55 |
| [app/nova/services/tools/utils/cache.ts](/app/nova/services/tools/utils/cache.ts) | TypeScript | 16 | 0 | 4 | 20 |
| [app/nova/services/tools/utils/rate-limiter.ts](/app/nova/services/tools/utils/rate-limiter.ts) | TypeScript | 20 | 0 | 4 | 24 |
| [app/nova/services/tools/utils/retry.ts](/app/nova/services/tools/utils/retry.ts) | TypeScript | 29 | 0 | 7 | 36 |
| [app/nova/services/vector-store/api-embeddings.ts](/app/nova/services/vector-store/api-embeddings.ts) | TypeScript | 117 | 5 | 24 | 146 |
| [app/nova/services/vector-store/in-memory.ts](/app/nova/services/vector-store/in-memory.ts) | TypeScript | 43 | 2 | 9 | 54 |
| [app/nova/services/vector-store/types.ts](/app/nova/services/vector-store/types.ts) | TypeScript | 18 | 0 | 2 | 20 |
| [app/nova/services/workspace/manager.ts](/app/nova/services/workspace/manager.ts) | TypeScript | 121 | 9 | 24 | 154 |
| [app/nova/services/workspace/managers/event-manager.ts](/app/nova/services/workspace/managers/event-manager.ts) | TypeScript | 46 | 0 | 9 | 55 |
| [app/nova/services/workspace/managers/file-system.ts](/app/nova/services/workspace/managers/file-system.ts) | TypeScript | 147 | 5 | 28 | 180 |
| [app/nova/services/workspace/managers/index.ts](/app/nova/services/workspace/managers/index.ts) | TypeScript | 3 | 0 | 1 | 4 |
| [app/nova/services/workspace/managers/state-manager.ts](/app/nova/services/workspace/managers/state-manager.ts) | TypeScript | 163 | 6 | 28 | 197 |
| [app/nova/services/workspace/types/event-manager.ts](/app/nova/services/workspace/types/event-manager.ts) | TypeScript | 17 | 3 | 5 | 25 |
| [app/nova/services/workspace/types/events.ts](/app/nova/services/workspace/types/events.ts) | TypeScript | 17 | 4 | 7 | 28 |
| [app/nova/services/workspace/types/file-system.ts](/app/nova/services/workspace/types/file-system.ts) | TypeScript | 14 | 4 | 5 | 23 |
| [app/nova/services/workspace/types/index.ts](/app/nova/services/workspace/types/index.ts) | TypeScript | 5 | 0 | 1 | 6 |
| [app/nova/services/workspace/types/state-manager.ts](/app/nova/services/workspace/types/state-manager.ts) | TypeScript | 11 | 4 | 5 | 20 |
| [app/nova/services/workspace/types/state.ts](/app/nova/services/workspace/types/state.ts) | TypeScript | 39 | 4 | 7 | 50 |
| [app/nova/stores/concurrency.ts](/app/nova/stores/concurrency.ts) | TypeScript | 18 | 0 | 3 | 21 |
| [app/nova/types/index.ts](/app/nova/types/index.ts) | TypeScript | 17 | 1 | 3 | 21 |
| [app/nova/utils/common.ts](/app/nova/utils/common.ts) | TypeScript | 58 | 3 | 6 | 67 |
| [app/page.tsx](/app/page.tsx) | TypeScript JSX | 31 | 5 | 7 | 43 |
| [app/pageMetadata.ts](/app/pageMetadata.ts) | TypeScript | 34 | 1 | 3 | 38 |
| [app/plugins/cn.ts](/app/plugins/cn.ts) | TypeScript | 100 | 10 | 2 | 112 |
| [app/plugins/en.ts](/app/plugins/en.ts) | TypeScript | 103 | 10 | 2 | 115 |
| [app/plugins/index.ts](/app/plugins/index.ts) | TypeScript | 23 | 0 | 5 | 28 |
| [app/plugins/ru.ts](/app/plugins/ru.ts) | TypeScript | 100 | 0 | 2 | 102 |
| [app/plugins/typing.ts](/app/plugins/typing.ts) | TypeScript | 4 | 0 | 2 | 6 |
| [app/polyfill.ts](/app/polyfill.ts) | TypeScript | 18 | 4 | 6 | 28 |
| [app/prompts-management/assistant/brd产品经理.md](/app/prompts-management/assistant/brd%E4%BA%A7%E5%93%81%E7%BB%8F%E7%90%86.md) | Markdown | 28 | 0 | 6 | 34 |
| [app/prompts-management/assistant/job.md](/app/prompts-management/assistant/job.md) | Markdown | 106 | 0 | 21 | 127 |
| [app/prompts-management/assistant/xiaoguang-隐式.md](/app/prompts-management/assistant/xiaoguang-%E9%9A%90%E5%BC%8F.md) | Markdown | 1 | 0 | 1 | 2 |
| [app/prompts-management/assistant/xiaoshaung.md](/app/prompts-management/assistant/xiaoshaung.md) | Markdown | 1 | 0 | 0 | 1 |
| [app/prompts-management/assistant/产品brd.md](/app/prompts-management/assistant/%E4%BA%A7%E5%93%81brd.md) | Markdown | 28 | 0 | 14 | 42 |
| [app/prompts-management/assistant/周报日报.md](/app/prompts-management/assistant/%E5%91%A8%E6%8A%A5%E6%97%A5%E6%8A%A5.md) | Markdown | 38 | 0 | 23 | 61 |
| [app/prompts-management/dev.md](/app/prompts-management/dev.md) | Markdown | 45 | 0 | 8 | 53 |
| [app/prompts-management/image gen.md](/app/prompts-management/image%20gen.md) | Markdown | 1 | 0 | 0 | 1 |
| [app/prompts-management/info extract.md](/app/prompts-management/info%20extract.md) | Markdown | 1 | 0 | 0 | 1 |
| [app/prompts-management/life copy.md](/app/prompts-management/life%20copy.md) | Markdown | 166 | 0 | 76 | 242 |
| [app/prompts-management/life.md](/app/prompts-management/life.md) | Markdown | 148 | 0 | 48 | 196 |
| [app/prompts-management/mask creator.md](/app/prompts-management/mask%20creator.md) | Markdown | 139 | 0 | 21 | 160 |
| [app/prompts-management/roleplay/唐三藏.md](/app/prompts-management/roleplay/%E5%94%90%E4%B8%89%E8%97%8F.md) | Markdown | 49 | 0 | 10 | 59 |
| [app/prompts-management/roleplay/孙悟空.md](/app/prompts-management/roleplay/%E5%AD%99%E6%82%9F%E7%A9%BA.md) | Markdown | 49 | 0 | 11 | 60 |
| [app/prompts-management/roleplay/工藤新一.md](/app/prompts-management/roleplay/%E5%B7%A5%E8%97%A4%E6%96%B0%E4%B8%80.md) | Markdown | 48 | 0 | 11 | 59 |
| [app/prompts-management/roleplay/庄子.md](/app/prompts-management/roleplay/%E5%BA%84%E5%AD%90.md) | Markdown | 48 | 0 | 11 | 59 |
| [app/prompts-management/roleplay/张明德-历史建筑设计师.md](/app/prompts-management/roleplay/%E5%BC%A0%E6%98%8E%E5%BE%B7-%E5%8E%86%E5%8F%B2%E5%BB%BA%E7%AD%91%E8%AE%BE%E8%AE%A1%E5%B8%88.md) | Markdown | 49 | 0 | 11 | 60 |
| [app/prompts-management/roleplay/李白.md](/app/prompts-management/roleplay/%E6%9D%8E%E7%99%BD.md) | Markdown | 47 | 0 | 10 | 57 |
| [app/prompts-management/roleplay/沙和尚.md](/app/prompts-management/roleplay/%E6%B2%99%E5%92%8C%E5%B0%9A.md) | Markdown | 49 | 0 | 11 | 60 |
| [app/prompts-management/roleplay/猪八戒.md](/app/prompts-management/roleplay/%E7%8C%AA%E5%85%AB%E6%88%92.md) | Markdown | 49 | 0 | 11 | 60 |
| [app/prompts-management/roleplay/王阳明.md](/app/prompts-management/roleplay/%E7%8E%8B%E9%98%B3%E6%98%8E.md) | Markdown | 49 | 0 | 12 | 61 |
| [app/prompts-management/roleplay/病娇女友.md](/app/prompts-management/roleplay/%E7%97%85%E5%A8%87%E5%A5%B3%E5%8F%8B.md) | Markdown | 50 | 0 | 16 | 66 |
| [app/prompts-management/roleplay/老子.md](/app/prompts-management/roleplay/%E8%80%81%E5%AD%90.md) | Markdown | 48 | 0 | 11 | 59 |
| [app/prompts-management/roleplay/诸葛亮.md](/app/prompts-management/roleplay/%E8%AF%B8%E8%91%9B%E4%BA%AE.md) | Markdown | 49 | 0 | 11 | 60 |
| [app/prompts-management/template/mask.md](/app/prompts-management/template/mask.md) | Markdown | 118 | 0 | 26 | 144 |
| [app/prompts-management/template/助手生成器.md](/app/prompts-management/template/%E5%8A%A9%E6%89%8B%E7%94%9F%E6%88%90%E5%99%A8.md) | Markdown | 53 | 0 | 23 | 76 |
| [app/prompts-management/template/角色生成器.md](/app/prompts-management/template/%E8%A7%92%E8%89%B2%E7%94%9F%E6%88%90%E5%99%A8.md) | Markdown | 95 | 0 | 34 | 129 |
| [app/prompts-management/xiaoguang-logic.md](/app/prompts-management/xiaoguang-logic.md) | Markdown | 35 | 0 | 19 | 54 |
| [app/prompts-management/写作.md](/app/prompts-management/%E5%86%99%E4%BD%9C.md) | Markdown | 67 | 0 | 28 | 95 |
| [app/router/protectedRoute.tsx](/app/router/protectedRoute.tsx) | TypeScript JSX | 15 | 1 | 6 | 22 |
| [app/services/api/agents.ts](/app/services/api/agents.ts) | TypeScript | 6 | 0 | 2 | 8 |
| [app/services/api/api.ts](/app/services/api/api.ts) | TypeScript | 140 | 9 | 29 | 178 |
| [app/services/api/auth.ts](/app/services/api/auth.ts) | TypeScript | 33 | 1 | 7 | 41 |
| [app/services/api/chats.ts](/app/services/api/chats.ts) | TypeScript | 141 | 10 | 15 | 166 |
| [app/services/api/orders.ts](/app/services/api/orders.ts) | TypeScript | 94 | 10 | 17 | 121 |
| [app/services/api/tarot.ts](/app/services/api/tarot.ts) | TypeScript | 19 | 1 | 4 | 24 |
| [app/services/api/user.ts](/app/services/api/user.ts) | TypeScript | 22 | 3 | 7 | 32 |
| [app/services/chatService.ts](/app/services/chatService.ts) | TypeScript | 222 | 15 | 24 | 261 |
| [app/services/ePayService.ts](/app/services/ePayService.ts) | TypeScript | 31 | 9 | 8 | 48 |
| [app/services/llm/client-service.ts](/app/services/llm/client-service.ts) | TypeScript | 97 | 0 | 17 | 114 |
| [app/services/llm/service.ts](/app/services/llm/service.ts) | TypeScript | 117 | 0 | 12 | 129 |
| [app/services/llm/types.ts](/app/services/llm/types.ts) | TypeScript | 67 | 1 | 7 | 75 |
| [app/services/midjourneyService.ts](/app/services/midjourneyService.ts) | TypeScript | 0 | 413 | 56 | 469 |
| [app/store/access.ts](/app/store/access.ts) | TypeScript | 127 | 8 | 24 | 159 |
| [app/store/auth.ts](/app/store/auth.ts) | TypeScript | 139 | 4 | 11 | 154 |
| [app/store/chat/actions.ts](/app/store/chat/actions.ts) | TypeScript | 371 | 12 | 56 | 439 |
| [app/store/chat/index.ts](/app/store/chat/index.ts) | TypeScript | 66 | 7 | 11 | 84 |
| [app/store/chat/initialState.ts](/app/store/chat/initialState.ts) | TypeScript | 11 | 0 | 3 | 14 |
| [app/store/chat/messageStorage.ts](/app/store/chat/messageStorage.ts) | TypeScript | 0 | 0 | 1 | 1 |
| [app/store/chat/selectors.ts](/app/store/chat/selectors.ts) | TypeScript | 36 | 1 | 12 | 49 |
| [app/store/chat/types.ts](/app/store/chat/types.ts) | TypeScript | 56 | 0 | 5 | 61 |
| [app/store/chat/utils.ts](/app/store/chat/utils.ts) | TypeScript | 62 | 2 | 7 | 71 |
| [app/store/config.ts](/app/store/config.ts) | TypeScript | 150 | 3 | 25 | 178 |
| [app/store/index.ts](/app/store/index.ts) | TypeScript | 5 | 2 | 1 | 8 |
| [app/store/mask-old.ts](/app/store/mask-old.ts) | TypeScript | 208 | 9 | 32 | 249 |
| [app/store/mask/actions.ts](/app/store/mask/actions.ts) | TypeScript | 82 | 0 | 13 | 95 |
| [app/store/mask/index.ts](/app/store/mask/index.ts) | TypeScript | 76 | 0 | 10 | 86 |
| [app/store/mask/initialState.ts](/app/store/mask/initialState.ts) | TypeScript | 6 | 0 | 2 | 8 |
| [app/store/mask/selectors.ts](/app/store/mask/selectors.ts) | TypeScript | 60 | 0 | 12 | 72 |
| [app/store/mask/types.ts](/app/store/mask/types.ts) | TypeScript | 29 | 0 | 6 | 35 |
| [app/store/mask/utils.ts](/app/store/mask/utils.ts) | TypeScript | 29 | 0 | 4 | 33 |
| [app/store/multiagents/actions.ts](/app/store/multiagents/actions.ts) | TypeScript | 574 | 4 | 79 | 657 |
| [app/store/multiagents/index.ts](/app/store/multiagents/index.ts) | TypeScript | 37 | 1 | 5 | 43 |
| [app/store/multiagents/selectors.ts](/app/store/multiagents/selectors.ts) | TypeScript | 64 | 4 | 14 | 82 |
| [app/store/multiagents/types.ts](/app/store/multiagents/types.ts) | TypeScript | 115 | 0 | 9 | 124 |
| [app/store/multiagents/utils.ts](/app/store/multiagents/utils.ts) | TypeScript | 134 | 10 | 23 | 167 |
| [app/store/plugin.ts](/app/store/plugin.ts) | TypeScript | 129 | 0 | 13 | 142 |
| [app/store/prompt.ts](/app/store/prompt.ts) | TypeScript | 157 | 1 | 29 | 187 |
| [app/store/update.ts](/app/store/update.ts) | TypeScript | 135 | 4 | 17 | 156 |
| [app/store/user.ts](/app/store/user.ts) | TypeScript | 104 | 4 | 8 | 116 |
| [app/store/workflow.ts](/app/store/workflow.ts) | TypeScript | 555 | 50 | 79 | 684 |
| [app/styles/animation.scss](/app/styles/animation.scss) | SCSS | 59 | 0 | 8 | 67 |
| [app/styles/fonts.scss](/app/styles/fonts.scss) | SCSS | 8 | 1 | 1 | 10 |
| [app/styles/globals.css](/app/styles/globals.css) | CSS | 40 | 3 | 3 | 46 |
| [app/styles/globals.scss](/app/styles/globals.scss) | SCSS | 110 | 0 | 8 | 118 |
| [app/styles/highlight.scss](/app/styles/highlight.scss) | SCSS | 91 | 8 | 17 | 116 |
| [app/styles/layout.scss](/app/styles/layout.scss) | SCSS | 332 | 28 | 65 | 425 |
| [app/styles/markdown.scss](/app/styles/markdown.scss) | SCSS | 977 | 1 | 176 | 1,154 |
| [app/styles/theme.scss](/app/styles/theme.scss) | SCSS | 84 | 8 | 24 | 116 |
| [app/styles/window.scss](/app/styles/window.scss) | SCSS | 51 | 0 | 10 | 61 |
| [app/types.ts](/app/types.ts) | TypeScript | 3 | 0 | 1 | 4 |
| [app/types/chat.ts](/app/types/chat.ts) | TypeScript | 84 | 0 | 9 | 93 |
| [app/types/index.ts](/app/types/index.ts) | TypeScript | 4 | 0 | 1 | 5 |
| [app/types/mask.ts](/app/types/mask.ts) | TypeScript | 59 | 1 | 6 | 66 |
| [app/types/react-virtual.d.ts](/app/types/react-virtual.d.ts) | TypeScript | 30 | 0 | 3 | 33 |
| [app/types/session.ts](/app/types/session.ts) | TypeScript | 3 | 1 | 1 | 5 |
| [app/types/workflow.ts](/app/types/workflow.ts) | TypeScript | 35 | 0 | 6 | 41 |
| [app/typing.ts](/app/typing.ts) | TypeScript | 1 | 0 | 1 | 2 |
| [app/utils.ts](/app/utils.ts) | TypeScript | 219 | 21 | 35 | 275 |
| [app/utils/alioss.ts](/app/utils/alioss.ts) | TypeScript | 51 | 4 | 9 | 64 |
| [app/utils/audio.ts](/app/utils/audio.ts) | TypeScript | 40 | 0 | 7 | 47 |
| [app/utils/chat/chat.ts](/app/utils/chat/chat.ts) | TypeScript | 50 | 2 | 8 | 60 |
| [app/utils/chat/token.ts](/app/utils/chat/token.ts) | TypeScript | 21 | 9 | 4 | 34 |
| [app/utils/checkers.ts](/app/utils/checkers.ts) | TypeScript | 13 | 0 | 5 | 18 |
| [app/utils/clone.ts](/app/utils/clone.ts) | TypeScript | 11 | 0 | 2 | 13 |
| [app/utils/cors.ts](/app/utils/cors.ts) | TypeScript | 40 | 0 | 11 | 51 |
| [app/utils/crypto.ts](/app/utils/crypto.ts) | TypeScript | 33 | 6 | 7 | 46 |
| [app/utils/debounce.ts](/app/utils/debounce.ts) | TypeScript | 18 | 0 | 2 | 20 |
| [app/utils/encryption.ts](/app/utils/encryption.ts) | TypeScript | 28 | 4 | 6 | 38 |
| [app/utils/format.ts](/app/utils/format.ts) | TypeScript | 24 | 3 | 2 | 29 |
| [app/utils/hooks.ts](/app/utils/hooks.ts) | TypeScript | 14 | 0 | 3 | 17 |
| [app/utils/merge.ts](/app/utils/merge.ts) | TypeScript | 15 | 0 | 1 | 16 |
| [app/utils/model.ts](/app/utils/model.ts) | TypeScript | 35 | 7 | 9 | 51 |
| [app/utils/request.ts](/app/utils/request.ts) | TypeScript | 71 | 2 | 15 | 88 |
| [app/utils/s3\_file\_storage.ts](/app/utils/s3_file_storage.ts) | TypeScript | 62 | 0 | 11 | 73 |
| [app/utils/store.ts](/app/utils/store.ts) | TypeScript | 60 | 0 | 6 | 66 |
| [app/utils/voicetotext.ts](/app/utils/voicetotext.ts) | TypeScript | 62 | 1 | 13 | 76 |

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details