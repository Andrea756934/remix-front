import { TestBed } from '@angular/core/testing';

import { MessageUnreadService } from './message-unread.service';

describe('JwtService', () => {
    let service: MessageUnreadService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(MessageUnreadService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
});