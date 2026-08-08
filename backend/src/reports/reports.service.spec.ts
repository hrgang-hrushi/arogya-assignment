import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { SpamReport, ReportCategory } from '../entities/spam-report.entity';
import { User, UserRole } from '../entities/user.entity';

describe('ReportsService', () => {
  let service: ReportsService;
  let mockRepository: any;

  const mockReporterUser: User = {
    id: 'user-uuid-1',
    email: 'reporter@arogya.com',
    passwordHash: 'hash',
    role: UserRole.REPORTER,
    createdAt: new Date(),
    updatedAt: new Date(),
    profile: null,
    reports: [],
  };

  const mockAnalystUser: User = {
    id: 'user-uuid-2',
    email: 'analyst@arogya.com',
    passwordHash: 'hash',
    role: UserRole.ANALYST,
    createdAt: new Date(),
    updatedAt: new Date(),
    profile: null,
    reports: [],
  };

  beforeEach(async () => {
    mockRepository = {
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockImplementation((report) => Promise.resolve({ id: 'report-uuid-123', ...report })),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: getRepositoryToken(SpamReport),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a spam report successfully', async () => {
    const createDto = {
      phoneNumber: '+18005550199',
      category: ReportCategory.SCAM,
      notes: 'Fake IRS call',
    };

    mockRepository.findOne.mockResolvedValue({
      id: 'report-uuid-123',
      reporterId: mockReporterUser.id,
      ...createDto,
    });

    const result = await service.createReport(createDto, mockReporterUser);
    expect(mockRepository.create).toHaveBeenCalled();
    expect(mockRepository.save).toHaveBeenCalled();
    expect(result.phoneNumber).toBe('+18005550199');
  });

  it('should filter reports by reporterId if user role is REPORTER', async () => {
    mockRepository.find.mockResolvedValue([
      { id: '1', reporterId: mockReporterUser.id, phoneNumber: '+18005550199' },
    ]);

    await service.getReportsForUser(mockReporterUser);
    expect(mockRepository.find).toHaveBeenCalledWith({
      where: { reporterId: mockReporterUser.id },
      order: { createdAt: 'DESC' },
      relations: ['reporter', 'reporter.profile'],
    });
  });

  it('should return all reports if user role is ANALYST', async () => {
    mockRepository.find.mockResolvedValue([
      { id: '1', reporterId: 'user-uuid-1', phoneNumber: '+18005550199' },
      { id: '2', reporterId: 'user-uuid-2', phoneNumber: '+18885550142' },
    ]);

    await service.getReportsForUser(mockAnalystUser);
    expect(mockRepository.find).toHaveBeenCalledWith({
      order: { createdAt: 'DESC' },
      relations: ['reporter', 'reporter.profile'],
    });
  });
});
